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
# Adapted from anima-webgpu (https://github.com/joykst96/anima-webgpu), export/shard_onnx_data.py, which is
# MIT-licensed. The notice below is the one that licence requires in every copy or substantial portion of the work.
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
"""Moves a graph's weights into shard files, each no larger than the hosted object cap.

A hosted object is one file, and the publish refuses one over its cap, so a graph's weights are written as shards of
the cap's size or less, and each tensor is kept whole inside one shard. A tensor over the cap is an error here, because
splitting it is the exporter's or the quantizer's job: it is written as several tensors before this step runs.

Tensors under INLINE_BYTES stay in the graph itself, so the graph file carries the small ones.
"""
import os

import onnx
from onnx import ModelProto, TensorProto, numpy_helper
from onnx.external_data_helper import load_external_data_for_tensor

INLINE_BYTES = 1024
ALIGNMENT = 64


def shard_model(
    model: ModelProto,
    base_dir: str,
    out_dir: str,
    stem: str,
    cap_bytes: int,
    graph_cap_bytes: int | None = None,
) -> list[str]:
    """Writes <stem>.onnx and its shard files to out_dir, and returns every file name written.

    cap_bytes limits each weight shard and each tensor; graph_cap_bytes limits the graph structure, which is its own hosted
    object, and is cap_bytes when unset. The two differ only in the self-test, whose tiny graph is larger than its tiny weights.
    """
    graph_cap = cap_bytes if graph_cap_bytes is None else graph_cap_bytes
    os.makedirs(out_dir, exist_ok=True)
    written: list[str] = []
    shard = None
    shard_size = 0
    for tensor in model.graph.initializer:
        if tensor.data_location == TensorProto.EXTERNAL:
            load_external_data_for_tensor(tensor, base_dir)
            tensor.data_location = TensorProto.DEFAULT
            del tensor.external_data[:]
        if not tensor.raw_data:
            tensor.raw_data = numpy_helper.to_array(tensor).tobytes()
        length = len(tensor.raw_data)
        if length <= INLINE_BYTES:
            continue
        if length > cap_bytes:
            raise ValueError(f"{tensor.name} is {length} bytes, over the {cap_bytes}-byte object cap, and must be split")

        padding = (-shard_size) % ALIGNMENT
        if shard is None or shard_size + padding + length > cap_bytes:
            if shard is not None:
                shard.close()
            name = f"{stem}-{len(written):04d}.bin"
            written.append(name)
            shard = open(os.path.join(out_dir, name), "wb")
            shard_size = 0
            padding = 0
        shard.write(b"\0" * padding)
        offset = shard_size + padding
        shard.write(tensor.raw_data)
        shard_size = offset + length

        tensor.data_location = TensorProto.EXTERNAL
        for key, value in (("location", written[-1]), ("offset", str(offset)), ("length", str(length))):
            entry = tensor.external_data.add()
            entry.key = key
            entry.value = value
        tensor.ClearField("raw_data")
    if shard is not None:
        shard.close()

    graph_name = f"{stem}.onnx"
    graph_path = os.path.join(out_dir, graph_name)
    onnx.save_model(model, graph_path)
    if os.path.getsize(graph_path) > graph_cap:
        raise ValueError(f"{graph_name} is over the {graph_cap}-byte object cap, so its graph must be split")
    return [graph_name, *written]


def shard_file(src: str, out_dir: str, stem: str, cap_bytes: int, graph_cap_bytes: int | None = None) -> list[str]:
    """Shards the graph at src, whose weights sit beside it, into out_dir."""
    model = onnx.load(src, load_external_data=False)
    return shard_model(model, os.path.dirname(os.path.abspath(src)), out_dir, stem, cap_bytes, graph_cap_bytes)


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Shard an ONNX graph's weights into hosted-object-sized files")
    parser.add_argument("--src", required=True)
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--stem", required=True)
    parser.add_argument("--cap-bytes", type=int, required=True)
    arguments = parser.parse_args()
    for name in shard_file(arguments.src, arguments.out_dir, arguments.stem, arguments.cap_bytes):
        print(name)
