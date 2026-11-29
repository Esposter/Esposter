# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "diffusers==0.43.0",
#   "numpy==2.5.5",
#   "onnx==1.23.2",
#   "onnxruntime==1.32.0",
#   "onnxscript==0.7.2",
#   "safetensors==0.8.0",
#   "torch==2.15.0",
#   "transformers==5.24.1",
# ]
# [tool.uv.sources]
# torch = { index = "pytorch-cpu" }
# [[tool.uv.index]]
# name = "pytorch-cpu"
# url = "https://download.pytorch.org/whl/cpu"
# explicit = true
# ///
# Adapted from anima-webgpu (https://github.com/joykst96/anima-webgpu), export/quantize_dit.py, which is MIT-licensed.
# The notice below is the one that licence requires in every copy or substantial portion of the work.
#
# MIT License
#
# Copyright (c) 2026 joykst96
#
# Permission is hereby granted, free of charge, to any person obtaining a copy
# of this software and associated documentation files (the "Software"), to deal
# in the Software without restriction, including without limitation the rights
# to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
# copies of the Software, and to permit persons to whom the Software is
# furnished to do so, subject to the following conditions:
#
# The above copyright notice and this permission notice shall be included in all
# copies or substantial portions of the Software.
#
# THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
# IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
# FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
# AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
# LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
# OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
# SOFTWARE.
"""Quantizes every weight a MatMul or a Linear's Gemm reads to MatMulNBits, ONNX Runtime's weight-only int4 or int8 operator.

The anima-webgpu port drives ONNX Runtime's own quantizer over a model loaded whole, which for a six-billion-parameter
denoiser is more memory than the converter's machine has. This quantizer reads one weight at a time from the export's
data file, quantizes it block by block with round-to-nearest, and drops the fp32 copy, so its peak is the quantized
model plus one weight. The packing (low nibble first at four bits, a zero point of 8 or 128) is ONNX Runtime's, and the
measurement step checks the output against the fp32 graph.

A weight whose quantized form is over the object cap is split along its output channels into several MatMulNBits whose
outputs are concatenated, so every tensor fits one hosted object.
"""
import math
import os

import numpy as np
import onnx
from onnx import ModelProto, NodeProto, TensorProto, helper, numpy_helper
from onnx.external_data_helper import load_external_data_for_tensor
from shardOnnxData import shard_model

MICROSOFT_DOMAIN = "com.microsoft"
MICROSOFT_OPSET_VERSION = 1


def quantize_rows(weight: np.ndarray, bits: int, block_size: int) -> tuple[np.ndarray, np.ndarray]:
    """Quantizes a [rows, inputs] weight in symmetric blocks, returning the packed values and each block's scale."""
    rows, inputs = weight.shape
    blocks = weight.reshape(rows, inputs // block_size, block_size).astype(np.float32)
    zero_point = 1 << (bits - 1)
    largest = zero_point - 1
    amax = np.abs(blocks).max(axis=2, keepdims=True)
    scales = np.where(amax == 0, 1.0, amax / largest).astype(np.float32)
    values = np.clip(np.round(blocks / scales) + zero_point, 0, 2 * zero_point - 1).astype(np.uint8)
    packed = values[..., 0::2] | (values[..., 1::2] << 4) if bits == 4 else values
    return packed.astype(np.uint8), scales[..., 0]


def resolve_weight(name: str, initializers: dict[str, TensorProto], producers: dict[str, NodeProto]) -> tuple[str | None, bool]:
    """The initializer a MatMul's second input is, and whether it holds the weight transposed, as [outputs, inputs]."""
    if name in initializers:
        return name, False
    producer = producers.get(name)
    if producer is not None and producer.op_type == "Transpose" and producer.input[0] in initializers:
        return producer.input[0], True
    return None, False


def resolve_gemm(node: NodeProto, initializers: dict[str, TensorProto]) -> tuple[str | None, bool, str]:
    """A Linear's Gemm: its weight, whether that holds it as [outputs, inputs], and its bias, or "" for none.

    A Gemm is a weight-only product plus a bias only when it neither scales nor transposes its input, so any other
    Gemm stops the conversion rather than being quantized as the wrong product.
    """
    if len(node.input) < 2 or node.input[1] not in initializers:
        return None, False, ""
    attributes = {attribute.name: helper.get_attribute_value(attribute) for attribute in node.attribute}
    if attributes.get("transA", 0) != 0 or attributes.get("alpha", 1.0) != 1.0 or attributes.get("beta", 1.0) != 1.0:
        raise ValueError(f"{node.output[0]} is a Gemm that scales or transposes its input, which MatMulNBits does not")
    bias = node.input[2] if len(node.input) > 2 else ""
    return node.input[1], bool(attributes.get("transB", 0)), bias


def split_rows(rows: int, inputs: int, bits: int, block_size: int, cap_bytes: int) -> int:
    """The output channels a part holds, so its packed weight and its scales fit one hosted object."""
    bytes_per_row = inputs * bits // 8 + inputs // block_size * 4
    return max(1, min(rows, cap_bytes // bytes_per_row))


def quantize_model(model: ModelProto, base_dir: str, bits: int, block_size: int, cap_bytes: int) -> ModelProto:
    if bits not in (4, 8):
        raise ValueError(f"bits must be 4 or 8, not {bits}")
    initializers = {tensor.name: tensor for tensor in model.graph.initializer}
    producers = {output: node for node in model.graph.node for output in node.output}
    replacements: dict[int, list[NodeProto]] = {}
    new_initializers: list[TensorProto] = []

    for index, node in enumerate(model.graph.node):
        if node.op_type == "Gemm":
            weight_name, transposed, bias = resolve_gemm(node, initializers)
        elif node.op_type == "MatMul" and len(node.input) == 2:
            weight_name, transposed = resolve_weight(node.input[1], initializers, producers)
            bias = ""
        else:
            continue
        if weight_name is None:
            continue
        tensor = initializers[weight_name]
        if tensor.data_location == TensorProto.EXTERNAL:
            load_external_data_for_tensor(tensor, base_dir)
        weight = numpy_helper.to_array(tensor)
        tensor.ClearField("raw_data")
        del tensor.external_data[:]
        tensor.data_location = TensorProto.DEFAULT

        weight_rows = weight if transposed else weight.T
        rows, inputs = weight_rows.shape
        if inputs % block_size != 0:
            raise ValueError(f"{weight_name} has {inputs} inputs, not a multiple of its {block_size}-element block")
        per_part = split_rows(rows, inputs, bits, block_size, cap_bytes)
        # A Gemm's bias is added after the product, so the product gets its own name for that Add to read
        matmul_output = f"{node.output[0]}.matmul" if bias else node.output[0]
        part_outputs: list[str] = []
        part_nodes: list[NodeProto] = []
        for part, start in enumerate(range(0, rows, per_part)):
            stop = min(rows, start + per_part)
            packed, scales = quantize_rows(weight_rows[start:stop], bits, block_size)
            values_name = f"{weight_name}.int{bits}.{part}"
            scales_name = f"{values_name}.scales"
            new_initializers.append(numpy_helper.from_array(packed, values_name))
            new_initializers.append(numpy_helper.from_array(scales.reshape(-1), scales_name))
            output_name = f"{matmul_output}.{part}" if math.ceil(rows / per_part) > 1 else matmul_output
            part_outputs.append(output_name)
            part_nodes.append(
                helper.make_node(
                    "MatMulNBits",
                    [node.input[0], values_name, scales_name],
                    [output_name],
                    name=f"{values_name}.matmul",
                    domain=MICROSOFT_DOMAIN,
                    K=inputs,
                    N=stop - start,
                    bits=bits,
                    block_size=block_size,
                ),
            )
        if len(part_outputs) > 1:
            part_nodes.append(helper.make_node("Concat", part_outputs, [matmul_output], name=f"{weight_name}.concat", axis=-1))
        if bias:
            part_nodes.append(helper.make_node("Add", [matmul_output, bias], [node.output[0]], name=f"{weight_name}.bias"))
        replacements[index] = part_nodes

    graph_nodes: list[NodeProto] = []
    for index, node in enumerate(model.graph.node):
        graph_nodes.extend(replacements.get(index, [node]))
    del model.graph.node[:]
    model.graph.node.extend(graph_nodes)
    model.graph.initializer.extend(new_initializers)
    prune_model(model)

    if not any(opset.domain == MICROSOFT_DOMAIN for opset in model.opset_import):
        model.opset_import.append(helper.make_opsetid(MICROSOFT_DOMAIN, MICROSOFT_OPSET_VERSION))
    return model


def prune_model(model: ModelProto) -> None:
    """Drops the nodes and initializers no graph output reads, such as a transpose a quantized weight replaced."""
    needed = {output.name for output in model.graph.output}
    kept_nodes: list[NodeProto] = []
    for node in reversed(model.graph.node):
        if any(output in needed for output in node.output):
            kept_nodes.append(node)
            needed.update(node.input)
    kept_nodes.reverse()
    del model.graph.node[:]
    model.graph.node.extend(kept_nodes)
    kept_initializers = [tensor for tensor in model.graph.initializer if tensor.name in needed]
    del model.graph.initializer[:]
    model.graph.initializer.extend(kept_initializers)


def quantize_file(
    src: str,
    out_dir: str,
    stem: str,
    bits: int,
    block_size: int,
    cap_bytes: int,
    graph_cap_bytes: int | None = None,
) -> list[str]:
    base_dir = os.path.dirname(os.path.abspath(src))
    model = onnx.load(src, load_external_data=False)
    quantized = quantize_model(model, base_dir, bits, block_size, cap_bytes)
    return shard_model(quantized, base_dir, out_dir, stem, cap_bytes, graph_cap_bytes)


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Quantize an ONNX graph's MatMul weights to int4 or int8")
    parser.add_argument("--src", required=True)
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--stem", required=True)
    parser.add_argument("--bits", type=int, choices=[4, 8], required=True)
    parser.add_argument("--block-size", type=int, default=32)
    parser.add_argument("--cap-bytes", type=int, required=True)
    arguments = parser.parse_args()
    for name in quantize_file(
        arguments.src, arguments.out_dir, arguments.stem, arguments.bits, arguments.block_size, arguments.cap_bytes
    ):
        print(name)
