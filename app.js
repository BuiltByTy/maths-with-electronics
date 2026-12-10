"use strict";

const PYODIDE_BASE = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
const RESISTANCES = [0, 47, 100, 220, 470];

const state = {
  pyodide: null,
  binaryCheck: null,
  challengeMaker: null,
  circuitSolve: null,
  missionCheck: null,
  target: null,
  round: 1,
  ready: false,
};

const elements = {
  target: document.querySelector("#target-number"),
  round: document.querySelector("#round-count"),
  bits: [...document.querySelectorAll(".bit-switch")],
  currentTotal: document.querySelector("#current-total"),
  binaryEquation: document.querySelector("#binary-equation"),
  binaryCode: document.querySelector("#binary-code"),
  binaryFeedback: document.querySelector("#binary-feedback"),
  checkBinary: document.querySelector("#check-binary"),
  resetBinary: document.querySelector("#reset-binary"),
  topology: [...document.querySelectorAll('input[name="topology"]')],
  switchA: document.querySelector("#switch-a"),
  switchB: document.querySelector("#switch-b"),
  resistance: document.querySelector("#resistance"),
  resistanceValue: document.querySelector("#resistance-value"),
  resistorSvgLabel: document.querySelector("#resistor-svg-label"),
  mission: document.querySelector("#mission-select"),
  missionHint: document.querySelector("#mission-hint"),
  circuitDiagram: document.querySelector("#circuit-diagram"),
  logicGate: document.querySelector("#logic-gate"),
  logicExplanation: document.querySelector("#logic-explanation"),
  currentMeter: document.querySelector("#current-meter"),
  brightnessOne: document.querySelector("#brightness-one"),
  brightnessTwo: document.querySelector("#brightness-two"),
  circuitMaths: document.querySelector("#circuit-maths"),
  missionFeedback: document.querySelector("#mission-feedback"),
  lampOne: document.querySelector(".lamp-one"),
  lampTwo: document.querySelector(".lamp-two"),
  pythonStatus: document.querySelector("#python-status"),
  pythonDot: document.querySelector("#python-dot"),
};

function fromPython(proxy) {
  const value = proxy.toJs({ dict_converter: Object.fromEntries });
  proxy.destroy();
  return value;
}

function selectedBits() {
  return elements.bits.map((button) => button.getAttribute("aria-pressed") === "true" ? 1 : 0);
}

function previewBinary() {
  const bits = selectedBits();
  const active = bits
    .map((bit, index) => bit ? Number(elements.bits[index].dataset.value) : 0)
    .filter(Boolean);
  const total = active.reduce((sum, value) => sum + value, 0);
  elements.currentTotal.textContent = total;
  elements.binaryCode.textContent = bits.join("");
  elements.binaryEquation.textContent = active.length ? `${active.join(" + ")} = ${total}` : "No lights are on yet";
  elements.binaryFeedback.textContent = "When you are ready, check your answer.";
  elements.binaryFeedback.className = "feedback";
}

function resetBits() {
  elements.bits.forEach((button) => {
    button.setAttribute("aria-pressed", "false");
    button.querySelector(".bit-state").textContent = "OFF";
  });
  previewBinary();
}

function newChallenge() {
  const proxy = state.challengeMaker(state.target);
  state.target = Number(proxy);
  if (typeof proxy.destroy === "function") proxy.destroy();
  elements.target.textContent = state.target;
  elements.round.textContent = `Puzzle ${state.round}`;
  resetBits();
}

function checkBinary() {
  const result = fromPython(state.binaryCheck(selectedBits(), state.target));
  elements.currentTotal.textContent = result.total;
  elements.binaryCode.textContent = result.bits;
  elements.binaryEquation.textContent = result.equation;
  elements.binaryFeedback.textContent = result.message;
  elements.binaryFeedback.className = `feedback ${result.tone}`;

  if (result.is_correct) {
    elements.checkBinary.textContent = "Next puzzle";
    elements.checkBinary.dataset.next = "true";
  }
}

function circuitInputs() {
  return {
    topology: elements.topology.find((input) => input.checked).value,
    switchA: elements.switchA.checked,
    switchB: elements.switchB.checked,
    resistance: RESISTANCES[Number(elements.resistance.value)],
  };
}

function setLamp(lamp, brightness) {
  lamp.classList.toggle("is-lit", brightness > 0);
  lamp.style.setProperty("--lamp-opacity", String(Math.max(.12, brightness / 100)));
}

function updateCircuit() {
  if (!state.ready) return;
  const inputs = circuitInputs();
  const result = fromPython(state.circuitSolve(inputs.topology, inputs.switchA, inputs.switchB, inputs.resistance));
  const mission = fromPython(state.missionCheck(
  elements.mission.value,
  inputs.topology,
  inputs.switchA,
  inputs.switchB,
  inputs.resistance,
));

  elements.resistanceValue.textContent = `${inputs.resistance} Ω`;
  elements.resistorSvgLabel.textContent = `${inputs.resistance} Ω`;
  elements.circuitDiagram.dataset.topology = inputs.topology;
  elements.circuitDiagram.classList.toggle("switch-a-on", inputs.switchA);
  elements.circuitDiagram.classList.toggle("switch-b-on", inputs.switchB);
  elements.circuitDiagram.classList.toggle("is-powered", inputs.topology === "series" && result.is_closed);
  elements.circuitDiagram.classList.toggle("branch-a-powered", inputs.topology === "parallel" && inputs.switchA);
  elements.circuitDiagram.classList.toggle("branch-b-powered", inputs.topology === "parallel" && inputs.switchB);

  elements.logicGate.textContent = result.logic_gate;
  elements.logicExplanation.textContent = result.logic_explanation;
  elements.currentMeter.innerHTML = `${result.current_ma.toFixed(1)} <small>mA</small>`;
  elements.brightnessOne.innerHTML = `${Math.round(result.brightness_one)} <small>%</small>`;
  elements.brightnessTwo.innerHTML = `${Math.round(result.brightness_two)} <small>%</small>`;
  elements.circuitMaths.textContent = result.maths;
  setLamp(elements.lampOne, result.brightness_one);
  setLamp(elements.lampTwo, result.brightness_two);
  elements.missionFeedback.textContent = mission.message;
  elements.missionFeedback.className = `mission-feedback${mission.passed ? " success" : ""}`;
}

function updateMissionHint() {
  const hints = {
    light_one: "Close the right switch or switches and keep resistance low.",
    night_light: "Add resistance until a lit bulb is gently glowing between 8% and 28%.",
    independent: "Try a parallel circuit with only one switch closed.",
  };
  elements.missionHint.textContent = hints[elements.mission.value];
  updateCircuit();
}

function enableActivities() {
  [...elements.bits, elements.checkBinary, elements.resetBinary, elements.switchA, elements.switchB, elements.resistance, elements.mission]
    .forEach((control) => { control.disabled = false; });
  state.ready = true;
  elements.pythonStatus.textContent = "Python engine ready";
  elements.pythonDot.className = "ready";
  newChallenge();
  updateCircuit();
}

async function loadPythonEngine() {
  try {
    if (typeof loadPyodide !== "function") throw new Error("Pyodide did not load from the CDN");
    state.pyodide = await loadPyodide({ indexURL: PYODIDE_BASE });
    const [binarySource, circuitSource] = await Promise.all([
      fetch("python/binary_engine.py").then((response) => {
        if (!response.ok) throw new Error("Could not load the binary engine");
        return response.text();
      }),
      fetch("python/circuit_engine.py").then((response) => {
        if (!response.ok) throw new Error("Could not load the circuit engine");
        return response.text();
      }),
    ]);
    await state.pyodide.runPythonAsync(binarySource);
    await state.pyodide.runPythonAsync(circuitSource);
    state.challengeMaker = state.pyodide.globals.get("make_binary_challenge");
    state.binaryCheck = state.pyodide.globals.get("check_binary_answer");
    state.circuitSolve = state.pyodide.globals.get("solve_circuit");
    state.missionCheck = state.pyodide.globals.get(
  "validate_mission_for_circuit"
);
    enableActivities();
  } catch (error) {
    console.error(error);
    elements.pythonStatus.textContent = "Python engine could not load";
    elements.pythonDot.className = "error";
    elements.binaryFeedback.textContent = "The Python engine could not start. Check your connection, then refresh the page.";
  }
}

elements.bits.forEach((button) => {
  button.addEventListener("click", () => {
    const isOn = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!isOn));
    button.querySelector(".bit-state").textContent = isOn ? "OFF" : "ON";
    elements.checkBinary.textContent = "Check my answer";
    delete elements.checkBinary.dataset.next;
    previewBinary();
  });
});

elements.checkBinary.addEventListener("click", () => {
  if (elements.checkBinary.dataset.next === "true") {
    state.round += 1;
    elements.checkBinary.textContent = "Check my answer";
    delete elements.checkBinary.dataset.next;
    newChallenge();
  } else {
    checkBinary();
  }
});

elements.resetBinary.addEventListener("click", () => {
  elements.checkBinary.textContent = "Check my answer";
  delete elements.checkBinary.dataset.next;
  resetBits();
});

[...elements.topology, elements.switchA, elements.switchB, elements.resistance].forEach((control) => {
  control.addEventListener("input", updateCircuit);
});
elements.mission.addEventListener("change", updateMissionHint);

window.addEventListener("beforeunload", () => {
  [state.challengeMaker, state.binaryCheck, state.circuitSolve, state.missionCheck]
    .forEach((proxy) => proxy?.destroy?.());
});

loadPythonEngine();
