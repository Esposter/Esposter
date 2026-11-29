# Adapted from anima-webgpu (https://github.com/joykst96/anima-webgpu), export/common.py, which is MIT-licensed.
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
"""Exports a module to ONNX with its weights beside the graph as external data files.

The export runs the dynamo exporter, which writes each weight straight to the data file, so a graph whose weights pass
a protobuf's two-gigabyte limit still exports. Its dynamic shapes are the caller's, named per axis.
"""
import torch


def export_onnx(
    module: torch.nn.Module,
    args: tuple,
    input_names: list[str],
    output_names: list[str],
    dynamic_shapes: tuple,
    path: str,
) -> None:
    with torch.no_grad():
        program = torch.onnx.export(
            module.eval(),
            args,
            dynamo=True,
            dynamic_shapes=dynamic_shapes,
            external_data=True,
            input_names=input_names,
            output_names=output_names,
        )
    # The exporter records each node's Python stack as node metadata. The runtime never reads it, and on a graph of
    # thousands of nodes it is enough to push the graph structure past the object cap, so it is cleared before the save.
    for node in program.model.graph:
        node.metadata_props.clear()
    program.save(path, external_data=True)
