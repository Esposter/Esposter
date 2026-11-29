# Adapted from anima-webgpu (https://github.com/joykst96/anima-webgpu), export/add_lora_slots.py, which is MIT-licensed.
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
"""Gives each LoRA-targetable linear layer of the denoiser a rank-48 slot beside it, fed at run time.

A linear layer's output y = W x gains scale * B (A x) through its slot, where A is the slot's down matrix, B its up
matrix and scale the LoRA's strength. The base weights never change, so one LoRA costs no re-export and no re-quantizing.

The anima-webgpu port inserts the slot into a graph it has already exported and finds each layer by its structure. Here
the slot is inserted into the PyTorch module before export instead, since the diffusers layers carry their module paths,
so each slot takes the path of the layer it sits beside and a LoRA's key maps to it by name.
"""
import re

from constants import LORA_SLOT_PATTERN, SLOT_SUFFIXES
from torch import nn
from torch.nn import functional as F

TARGET = re.compile(LORA_SLOT_PATTERN)


class LoraSlotLinear(nn.Module):
    """A linear layer whose output gains its slot's low-rank branch, from the feeds its graph sets on it before each call."""

    def __init__(self, linear: nn.Linear, slot: str):
        super().__init__()
        self.linear = linear
        self.slot = slot
        self.feeds = None

    def forward(self, x):
        down, up, scale = self.feeds
        return self.linear(x) + scale * F.linear(F.linear(x, down), up)


def add_lora_slots(model: nn.Module) -> dict[str, tuple[int, int]]:
    """Replaces every targeted linear with its slot and returns each slot's (input, output) width, in module order."""
    slots: dict[str, tuple[int, int]] = {}
    for name, module in list(model.named_modules()):
        if not isinstance(module, nn.Linear) or not TARGET.match(name):
            continue
        parent_name, _, child = name.rpartition(".")
        parent = model.get_submodule(parent_name) if parent_name else model
        setattr(parent, child, LoraSlotLinear(module, name))
        slots[name] = (module.in_features, module.out_features)
    return slots


def slot_input_names(slot: str) -> list[str]:
    return [f"{slot}.{suffix}" for suffix in SLOT_SUFFIXES]
