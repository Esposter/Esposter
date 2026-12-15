# Parity music scores

`pnpm -C scripts genshin:parity listen` compares each offline render at 22050 Hz with its decoded playlist sources after trimming.
Live gain, rests and door effects are excluded. The control delays the reference by 250 ms and trims the tail.
Pitch agreement measures the balance of pitch classes, with 1 meaning identical. Lower mean absolute band error is better.
Negative bias means the render is quieter. A control is a comparison point and sets no pass threshold.

| Segment | Source ids | Seconds | Delayed pitch | Delayed error |
| :------ | :--------- | ------: | ------------: | ------------: |
| `435559168` | 476352662 | 104.000 | 0.819727 | 3.331 dB |
| `1041996604` | 1045584607 | 92.750 | 0.745965 | 5.753 dB |

| Screen | Segment | Pitch agreement | Distance | 63 Hz | 125 Hz | 250 Hz | 500 Hz | 1 kHz | 2 kHz | 4 kHz | 8 kHz |
| :----- | :------ | --------------: | -------: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `LoginMusic` | `435559168` | 0.893373 | 5.046 dB | 5.5 | 4.7 | 4.6 | 4.1 | 4.6 | 5.3 | 5.8 | 5.8 |
| `LoginMusic` | `1041996604` | 0.877239 | 5.279 dB | 5.6 | 4.2 | 4.5 | 3.8 | 5.6 | 6.0 | 5.6 | 6.9 |

| Screen | Segment | 63 Hz bias | 125 Hz bias | 250 Hz bias | 500 Hz bias | 1 kHz bias | 2 kHz bias | 4 kHz bias | 8 kHz bias |
| :----- | :------ | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `LoginMusic` | `435559168` | 2.1 | 1.9 | -2.4 | -0.4 | -0.8 | -0.8 | 1.3 | 1.2 |
| `LoginMusic` | `1041996604` | -0.4 | 1.7 | -2.4 | -2.4 | -2.2 | -1.4 | -0.4 | -4.0 |
