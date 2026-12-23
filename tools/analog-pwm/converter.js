// Analog and PWM converter: links a voltage, an analogRead value and an
// analogWrite value, and shows the working, pictures and Arduino code.
(function () {
  const SUPPLY_VOLTS = 5;
  const READING_STEPS = 1024; // The Uno splits 0-5 V into 1024 steps...
  const MAX_READING = 1023; // ...numbered 0 to 1023.
  const MAX_PWM = 255;

  // "fullScale" is the number that stands for the full 5 V.
  const fields = {
    voltage: { max: SUPPLY_VOLTS, fullScale: SUPPLY_VOLTS, wholeOnly: false },
    reading: { max: MAX_READING, fullScale: READING_STEPS, wholeOnly: true },
    pwm: { max: MAX_PWM, fullScale: MAX_PWM, wholeOnly: true },
  };

  const byId = (id) => document.getElementById(id);

  function setText(id, text) {
    byId(id).textContent = text;
  }

  // Rounds for display and drops spare zeros: 2.500 becomes "2.5".
  function format(number, decimals = 3) {
    return String(Number(number.toFixed(decimals)));
  }

  // "= 2.5" when the shown number is exact, "≈ 3.296" when it was rounded.
  function equals(number, decimals = 3) {
    const shown = format(number, decimals);
    const isExact = Math.abs(number - Number(shown)) < 1e-9;
    return `${isExact ? "=" : "≈"} ${shown}`;
  }

  // Returns { value } for good input, or { error } with a message to show.
  function parse(text, field) {
    const range = `from 0 to ${field.max}`;
    const trimmed = text.trim();
    if (trimmed === "") return { error: `Type a number ${range}.` };
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(trimmed)) {
      return { error: `Use digits only: a number ${range}.` };
    }
    const value = Number(trimmed);
    if (value < 0 || value > field.max) {
      return { error: `This must be ${range}.` };
    }
    if (field.wholeOnly && !Number.isInteger(value)) {
      return { error: `Use a whole number ${range}.` };
    }
    return { value: Math.abs(value) }; // Math.abs turns "-0" into 0.
  }

  function showError(name, message) {
    setText(`${name}-error`, message);
    byId(name).setAttribute("aria-invalid", String(message !== ""));
  }

  function convert(source, value) {
    const { fullScale } = fields[source];
    const scaleTo = (target) => (value * target) / fullScale;
    const exactReading = scaleTo(READING_STEPS);
    const exactPwm = scaleTo(MAX_PWM);
    return {
      source,
      value,
      voltage: scaleTo(SUPPLY_VOLTS),
      exactReading,
      // The chip rounds readings down, and cannot go above 1023.
      reading: Math.min(Math.floor(exactReading), MAX_READING),
      exactPwm,
      pwm: Math.round(exactPwm),
    };
  }

  function showWorking(result) {
    const { source, value, exactReading, reading, exactPwm, pwm } = result;
    const start = `${value} ÷ ${fields[source].fullScale}`;

    byId("to-reading").hidden = source === "reading";
    let readingNote = "";
    if (exactReading === READING_STEPS) {
      readingNote = `, but the highest reading is ${MAX_READING}`;
    } else if (exactReading !== reading) {
      readingNote = `, rounded down to ${reading}`;
    }
    setText(
      "to-reading",
      `Reading: ${start} × ${READING_STEPS} ${equals(exactReading)}${readingNote}`
    );
    setText(
      "reading-to-voltage",
      `Voltage from reading: ${reading} ÷ ${READING_STEPS} × ${SUPPLY_VOLTS} ` +
        `${equals(readingToVolts(reading))} V`
    );

    byId("to-pwm").hidden = source === "pwm";
    const pwmNote = exactPwm === pwm ? "" : `, rounded to ${pwm}`;
    setText(
      "to-pwm",
      `PWM value: ${start} × ${MAX_PWM} ${equals(exactPwm)}${pwmNote}`
    );
    setText(
      "pwm-to-duty",
      `Duty cycle: ${pwm} ÷ ${MAX_PWM} × 100 ${equals(dutyPercent(pwm), 1)}%`
    );
    setText(
      "pwm-to-voltage",
      `Average voltage: ${pwm} ÷ ${MAX_PWM} × ${SUPPLY_VOLTS} ` +
        `${equals(pwmToVolts(pwm))} V`
    );
  }

  const readingToVolts = (reading) => (reading * SUPPLY_VOLTS) / READING_STEPS;
  const pwmToVolts = (pwm) => (pwm * SUPPLY_VOLTS) / MAX_PWM;
  const dutyPercent = (pwm) => (pwm * 100) / MAX_PWM;

  function wavePath(duty) {
    const left = 40;
    const right = 316;
    const high = 15;
    const low = 70;
    if (duty === 0) return `M${left} ${low}H${right}`;
    if (duty === 1) return `M${left} ${high}H${right}`;
    const cycles = 4;
    const cycleWidth = (right - left) / cycles;
    let path = `M${left} ${low}`;
    for (let i = 0; i < cycles; i++) {
      const start = left + i * cycleWidth;
      path += `V${high}H${start + duty * cycleWidth}V${low}H${start + cycleWidth}`;
    }
    return path;
  }

  function showPictures({ reading, pwm }) {
    const volts = readingToVolts(reading);
    byId("voltage-bar").setAttribute("width", (volts / SUPPLY_VOLTS) * 300);
    byId("voltage-picture").setAttribute(
      "aria-label",
      `Bar filled to ${format(volts)} V out of ${SUPPLY_VOLTS} V`
    );

    byId("wave").setAttribute("d", wavePath(pwm / MAX_PWM));
    let waveLabel = `Wave switching between 0 V and 5 V, on for ${format(dutyPercent(pwm), 1)}% of the time`;
    if (pwm === 0) waveLabel = "Flat line at 0 V: the pin is always off";
    if (pwm === MAX_PWM) waveLabel = "Flat line at 5 V: the pin is always on";
    byId("wave-picture").setAttribute("aria-label", waveLabel);
  }

  function showCode({ reading, pwm }) {
    setText(
      "read-code",
      `// Reads the voltage on pin A0 and prints it twice a second.
// Example: a reading of ${reading} means about ${format(readingToVolts(reading))} V.

const int inputPin = A0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int reading = analogRead(inputPin);
  float voltage = reading * 5.0 / 1024.0;

  Serial.print("Reading: ");
  Serial.print(reading);
  Serial.print("  Voltage: ");
  Serial.print(voltage, 3);
  Serial.println(" V");

  delay(500);
}
`
    );
    setText(
      "write-code",
      `// Sends a PWM output to pin 9.
// ${pwm} out of 255 is on for about ${format(dutyPercent(pwm), 1)}% of the time (average about ${format(pwmToVolts(pwm))} V).

const int outputPin = 9;
const int pwmValue = ${pwm};

void setup() {
  pinMode(outputPin, OUTPUT);
  analogWrite(outputPin, pwmValue);
}

void loop() {
  // Nothing to do here: the output keeps running by itself.
}
`
    );
  }

  function clearCopyMessages() {
    document.querySelectorAll(".copy-status").forEach((status) => {
      status.textContent = "";
    });
  }

  // Runs whenever a box changes. "source" is the box being typed in.
  function update(source) {
    const { value, error } = parse(byId(source).value, fields[source]);
    const result = error ? null : convert(source, value);

    for (const name of Object.keys(fields)) {
      showError(name, name === source && error ? error : "");
      if (name !== source) {
        byId(name).value = result ? format(result[name]) : "";
      }
    }

    clearCopyMessages();
    byId("results").hidden = !result;
    if (result) {
      showWorking(result);
      showPictures(result);
      showCode(result);
    }
  }

  async function copyCode(button) {
    const code = byId(button.dataset.copy);
    const status = button.parentElement.querySelector(".copy-status");
    clearCopyMessages();
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = "Copied.";
    } catch {
      // The browser blocked copying, so select the code for the student.
      window.getSelection().selectAllChildren(code);
      status.textContent =
        "Your browser blocked copying. The code is selected: press Ctrl+C (Cmd+C on a Mac), or use your phone's Copy option.";
    }
  }

  for (const name of Object.keys(fields)) {
    byId(name).addEventListener("input", () => update(name));
  }
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", () => copyCode(button));
  });

  byId("voltage").value = "2.5";
  update("voltage");
})();
