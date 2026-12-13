"""Compose PELAGIA's original score from the trailer's real contact cue sheet."""
import json
import os
from pathlib import Path
import numpy as np
from scipy.io.wavfile import write
from scipy.signal import butter, sosfilt, fftconvolve

directory = Path(os.environ.get("PELAGIA_MEDIA", ".render"))
sheet = json.loads((directory / "music.json").read_text())
sr = 48000
length = int(sheet["duration"] * sr)
rng = np.random.default_rng(7447)
mix = np.zeros((length, 2))
wet = np.zeros_like(mix)
tau = 2 * np.pi


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def segment(start, duration):
    a = max(0, round(start * sr))
    end = min(length, a + round(duration * sr))
    return slice(a, end), np.arange(end - a) / sr


def place(part, signal, pan=0, send=0.25):
    pan = np.clip(pan, -1, 1)
    gain = np.sqrt(np.array([1 - pan, 1 + pan]) * .5)
    stereo = signal[:, None] * gain
    mix[part] += stereo
    if send:
        wet[part] += stereo * send


def smooth(s):
    v = np.clip(s, 0, 1)
    return (3 - 2 * v) * v * v


def pad(start, note, duration, volume, pan):
    part, t = segment(start, duration)
    f = hz(note)
    p = tau * f * t
    breath = rng.uniform(0, tau)
    phase = p + .29 * np.sin(.92 * t + breath)
    body = (.66 * np.sin(phase) + .42 * np.sin(phase * 1.0021 + .21)
            + .26 * np.sin(phase * .9987 - .22) + .12 * np.sin(phase * 2)
            + .06 * np.sin(phase * 3.001))
    env = smooth(t / 1.17) * smooth((duration - t) / 2.3)
    place(part, volume * body * env * (.87 + .13 * np.sin(2.2 * t + breath)), pan, .36)


def glass(start, note, volume, pan=0, duration=2.5):
    part, t = segment(start, duration)
    f = hz(note)
    phase = tau * f * t + .18 * np.sin(1.7 * t)
    # A soft attack followed by rapidly fading inharmonic partials.
    body = np.sin(phase) + .44 * np.sin(phase * 1.0016 + .14)
    body += (.17 * np.sin(phase * 2.01) + .077 * np.sin(phase * 3.98)
             + .049 * np.sin(phase * 5.34)) * np.exp(-5.4 * t)
    env = smooth(t / .017) * np.exp(-4.45 * t / duration) * smooth((duration - t) / .13)
    place(part, volume * body * env, pan, .73)


def swell(start, note=38, volume=.3):
    part, t = segment(start, 2.75)
    phase = tau * hz(note) * t + 5.6 * (1 - np.exp(-18 * t))
    body = np.sin(phase) + .17 * np.sin(2 * phase)
    env = smooth(t / .037) * np.exp(-2.2 * t) * smooth((2.75 - t) / .4)
    place(part, body * volume * env, 0, .08)


def tide(center):
    start = max(0, center - 1.56)
    part, t = segment(start, 3.81)
    t = t + start - center
    for pan in [-.84, .84]:
        noise = rng.normal(size=t.size)
        low = sosfilt(butter(3, [150, 1280], fs=sr, btype="bandpass", output="sos"), noise)
        crest = sosfilt(butter(3, [1800, 5200], fs=sr, btype="bandpass", output="sos"), noise)
        env = np.where(t < 0, np.exp(-((t - .04) / .52)**2), np.exp(-t / .46))
        place(part, (.125 * low + .019 * crest) * env, pan, .39)


# D major pentatonic. Harmonic changes lean into the transitions between habitats.
changes = [
    (0, (38, 45, 54, 57, 64)),
    (3.85, (35, 42, 50, 57, 62)),
    (7.02, (31, 43, 50, 57, 59)),
    (9.81, (38, 45, 52, 54, 61)),
    (12.68, (33, 45, 52, 59, 62)),
    (15.27, (35, 42, 50, 57, 64)),
    (19.8, (31, 43, 50, 57, 59)),
    (22.65, (33, 45, 52, 57, 62)),
    (25.25, (35, 42, 50, 57, 62)),
    (28.2, (31, 43, 50, 57, 62)),
    (31.22, (38, 45, 54, 57, 64)),
    (33.91, (33, 40, 52, 57, 59)),
    (36.21, (35, 42, 50, 54, 61)),
    (38.93, (31, 38, 50, 55, 59)),
    (41.43, (33, 45, 52, 57, 62)),
    (43.84, (31, 43, 50, 57, 59)),
    (46.21, (38, 45, 54, 57, 64))
]
for i, (start, chord) in enumerate(changes):
    until = changes[i+1][0] if i+1 < len(changes) else sheet["duration"]
    for j, note in enumerate(chord):
        pad(start + j * .035, note, until - start + 2.9, [.143, .095, .088, .063, .045][j],
            [0, -.26, .55, -.65, .35][j])
    if i:
        swell(start + .18, chord[0], .177)
for start in sheet["cuts"][1:]:
    tide(start)
    swell(start, 38 if start in (4, 10, 31.5, 46.5) else 33, .244)

# A four-note call first heard at the surface. The cue sheet answers it below.
theme = [
    (.52, 69, 1), (1.14, 76, .78), (1.99, 74, .88), (3.14, 66, .72),
    (4.42, 62, .68), (7.1, 59, .66), (8.45, 66, .76),
    (10.45, 69, .82), (11.8, 76, .52), (13.19, 74, .74), (14.27, 69, .58),
    (15.67, 59, 1.1), (16.88, 66, .72), (17.7, 74, 1.06), (19.1, 69, .48),
    (20.36, 67, .78), (22.02, 76, .51), (24.01, 71, .59),
    (25.77, 66, .82), (27.12, 69, .38), (28.71, 71, .64), (30.36, 76, .66),
    (31.64, 74, .95), (32.25, 81, .73), (33.13, 78, .88), (34.17, 76, .66),
    (35.45, 69, .69), (36.68, 59, .98), (37.22, 66, .61), (38.18, 74, .92),
    (39.14, 71, .72), (40.4, 67, .44), (41.67, 69, .81), (42.12, 76, .6),
    (42.94, 78, .74), (44.03, 79, .84), (44.73, 83, .55), (45.54, 81, .69),
    (46.72, 69, 1), (47.36, 76, .72), (48.19, 74, .87), (49.29, 66, .55),
    (49.78, 62, .72)
]
for i, (start, note, weight) in enumerate(theme):
    glass(start, note, weight * .126, .35 * np.sin(i * 1.63), 3.8)

scale = (62, 64, 66, 69, 71, 74, 76, 78, 81, 83)
prev = -2
for t, n, pan, kind in sorted(sheet["cues"]):
    weight = .052 if t - prev > .11 else .026
    prev = t
    note = scale[n % len(scale)]
    glass(t, note, weight, pan, 1.85)
    if kind == "cross":
        glass(t + .04, note + 7, .036, -pan, 1.6)
# Low-frequency sea bed and a short, decorrelated reverberation tail.
clock = np.arange(length) / sr
for channel in range(2):
    background = sosfilt(butter(3, [75, 710], btype="bandpass", fs=sr, output="sos"),
                         rng.normal(size=length))
    mix[:, channel] += background * (.041 + .011 * np.sin(.73 * clock + channel))
    time = np.arange(int(sr * 2.44)) / sr
    impulse = rng.normal(size=time.size) * np.exp(-3.2 * time) * smooth(time / .06)
    impulse /= np.sqrt(np.sum(impulse * impulse))
    tail = fftconvolve(wet[:, 1-channel], impulse, mode="full")[:length]
    mix[:, channel] += .35 * sosfilt(butter(2, 4000, fs=sr, output="sos"), tail)
for delay, gain in [(.256, .25), (.381, .29), (.763, .17), (1.144, .08)]:
    shift = int(sr * delay)
    mix[shift:] += gain * wet[:-shift, ::-1]

mix = sosfilt(butter(2, 32, fs=sr, btype="highpass", output="sos"), mix, axis=0)
mix *= (smooth(clock / .3) * smooth((sheet["duration"] - clock) / 1.95))[:, None]
mix *= .15 / max(1e-6, np.sqrt(np.mean(mix**2)))
mix = np.tanh(mix * 1.21) * .917
print(f'{sheet["duration"]} s, {len(sheet["cues"])} cues, RMS {np.sqrt(np.mean(mix**2)):.3f}, peak {abs(mix).max():.3f}')
write(directory / 'score.wav', sr, np.int16(mix * 32767))
