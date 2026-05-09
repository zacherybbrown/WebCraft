import { createWebGLContext, createProgram, resizeCanvasToDisplaySize } from "./compat/opengl-webgl.js";
import { JavaString, JavaHashMap, JavaSystem } from "./compat/java-compat.js";

const status = document.getElementById("gameStatus");
const canvas = document.getElementById("gameCanvas");

function updateStatus(message) {
  if (status) status.textContent = message;
}

function getVersionFromQuery() {
  return new URLSearchParams(window.location.search).get("version") || "unknown";
}

function initPlaceholderScene(gl) {
  const vertexSource = `#version 100
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }`;

  const fragmentSource = `#version 100
  precision mediump float;
  uniform vec4 u_color;
  void main() {
    gl_FragColor = u_color;
  }`;

  const program = createProgram(gl, vertexSource, fragmentSource);
  const positionLocation = gl.getAttribLocation(program, "a_position");
  const colorLocation = gl.getUniformLocation(program, "u_color");

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 0, 1]), gl.STATIC_DRAW);

  gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
  gl.clearColor(0.05, 0.08, 0.12, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);

  gl.useProgram(program);
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
  gl.uniform4f(colorLocation, 0.2, 0.7, 0.9, 1);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

async function ensureAuth() {
  try {
    const response = await fetch("/api/profile");
    if (!response.ok) {
      window.location.href = "/login.html";
      return false;
    }
    return true;
  } catch (_error) {
    window.location.href = "/login.html";
    return false;
  }
}

async function init() {
  if (!canvas) {
    updateStatus("Canvas not available.");
    return;
  }

  if (!(await ensureAuth())) {
    return;
  }

  const version = getVersionFromQuery();
  const javaName = new JavaString(`WebCraft runtime for ${version}`);
  const map = new JavaHashMap();
  map.put("version", version);
  map.put("platform", "webgl");

  updateStatus(`Starting runtime: ${javaName.toString()}`);
  console.log("Java system times", JavaSystem.currentTimeMillis(), JavaSystem.nanoTime());
  console.log("Runtime info", Array.from(map.values()));

  const gl = createWebGLContext(canvas);
  if (!gl) {
    updateStatus("Unable to initialize WebGL.");
    return;
  }

  const resize = () => {
    if (resizeCanvasToDisplaySize(canvas)) {
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
  };

  resize();
  window.addEventListener("resize", resize);
  initPlaceholderScene(gl);
  updateStatus(`Runtime ready for version ${version}`);
}

init().catch((error) => {
  updateStatus(`Initialization error: ${error.message}`);
  console.error(error);
});
