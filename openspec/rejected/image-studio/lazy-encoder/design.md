# Lazy encoder not built

Loading the picture encoder on the first picture, rather than with the model, so a visitor who never chooses a picture holds none of the encoder's 0.13 GiB.

## Why rejected

The Detailed 1024 px run with the encoder held peaks at 19.59 GiB, in the decode, on the RX 7900 XT in Chrome 159, which is within the 20 GiB card budget. The encoder's 0.13 GiB is therefore not needed to fit the budget, and a lazy load would cost a change to the load contract, a session loaded on the first picture, and a failure path for a picture chosen while the encoder is still loading.

**Revisit when:** a measured decode peak with the encoder goes above the card budget, or the budget falls below the measured peak.
