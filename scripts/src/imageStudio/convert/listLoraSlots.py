# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "onnx==1.23.2",
# ]
# ///
"""Lists the LoRA slots a denoiser graph feeds, in the order the graph declares them.

Each slot is three graph inputs, `<slot>.down`, `<slot>.up` and `<slot>.scale`, where down maps the layer's input to the
rank and up maps the rank to its output. The graph is read without its weights, so a build's sharded data is not
needed. The last line printed is the JSON list of {slotName, inputDimension, outputDimension}.
"""

import argparse
import json

import onnx

parser = argparse.ArgumentParser()
parser.add_argument("--src", required=True, help="The denoiser's .onnx graph")
args = parser.parse_args()

graph = onnx.load(args.src, load_external_data=False).graph
shapes = {
    entry.name: [dimension.dim_value for dimension in entry.type.tensor_type.shape.dim] for entry in graph.input
}
slots = []
for name in shapes:
    if not name.endswith(".down"):
        continue
    slot = name.removesuffix(".down")
    down, up = shapes[f"{slot}.down"], shapes[f"{slot}.up"]
    slots.append({"slotName": slot, "inputDimension": down[1], "outputDimension": up[0]})
print(json.dumps(slots))
