# Render with three.js on WebGL 2, not WebGPU

The photorealistic look comes from ready-made PBR assets with baked lighting, which does not need WebGPU. As of December 2026 three.js still calls its WebGPURenderer experimental, WebGPU is not shipped on Samsung Xclipse (Exynos) GPUs, and there are reports of memory kills on iOS 26, so we render with three.js `WebGLRenderer` on WebGL 2 to reach every powerful modern phone.

## Consequences

- Moving to WebGPU later means porting post-processing and any custom shaders to the TSL stack.
- Objects that physics can move get no lightmap: they are lit by light probes and an environment map, and the scene is baked with them hidden.
