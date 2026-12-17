/**
 * Allam Cycle Suite — Studio 06 Published Flowchart Configuration
 * Upload this file alongside index.html on GitHub Pages to apply your edited texts, box sizes, and default view across all browsers.
 */
window.ALLAM_FLOWCHART_CONFIG = /*__FC06_CONFIG_START__*/{
  "configVersion": "2026-12-17T14:18:54.520Z",
  "baseTemplate": "balanced",
  "theme": "web",
  "fontScale": 100,
  "cornerRadius": 8,
  "verticalGap": 22,
  "zoomPct": 0,
  "journalClean": true,
  "exportPreset": "exact-3x",
  "vis": {
    "basisCol": true,
    "extCol": true,
    "colHeaders": true,
    "noLoops": true,
    "constraints": true,
    "optFrame": true
  },
  "layout": {
    "basisW": 140,
    "centerW": 280,
    "extW": 140,
    "gateScale": 98
  },
  "boxSizes": {
    "phase_p0": {
      "w": 336,
      "h": 92,
      "fontScale": 120
    },
    "phase_p1": {
      "w": 336,
      "h": 94,
      "fontScale": 120
    },
    "phase_p28": {
      "w": 336,
      "h": 112,
      "fontScale": 120
    },
    "phase_p9": {
      "w": 336,
      "h": 78,
      "fontScale": 120
    },
    "phase_p10": {
      "w": 336,
      "h": 98,
      "fontScale": 120
    },
    "ext_heat": {
      "w": 250,
      "fontScale": 120
    },
    "ext_o2": {
      "w": 250,
      "h": 60,
      "fontScale": 120
    },
    "ext_asu": {
      "w": 250,
      "h": 60,
      "fontScale": 120
    },
    "basis_p0": {
      "w": 200,
      "h": 80,
      "fontScale": 120
    },
    "basis_p1": {
      "w": 200,
      "h": 60,
      "fontScale": 120
    },
    "basis_p28": {
      "w": 200,
      "h": 60,
      "fontScale": 120
    },
    "basis_p9": {
      "w": 200,
      "h": 80,
      "fontScale": 120
    },
    "basis_p10": {
      "w": 200,
      "h": 80,
      "fontScale": 120
    },
    "constraints": {
      "h": 32,
      "fontScale": 120
    }
  },
  "exportTitle": "Allam Cycle Supervisory Startup Control Flowchart (P0–P10)",
  "exportSubtitle": "Translating optimization objectives (P0–P8) and steady-state benchmarks (P9–P10) into sequential plant control.",
  "takeaway": "Supervisory startup control sequence: P0 establishes zero-fuel motoring (η_is = 0, 223.4 °C, 224 kg/s) via external preheating (3.18 MW); P1 minimizes firing temperature (131.9 °C) at FSNL; max(W_gross) across P2–P8 transitions from 61.2 bar pump lift (P2–P5) to backpressure step-down (P6–P8, 68.7% ramp peak); P9 opens CO₂ bleed (81.2 kg/s) at 1,150 °C TIT; and P10 integrates ASU heat (+40.5 °C T_dil) to reach 583.2 MW and 76.0% efficiency.",
  "nodes": {
    "colHeaders": {
      "left": "MODELING BASIS",
      "center": "SEQUENTIAL STATE-TRANSITION FLOW",
      "right": "EXTERNAL & UTILITY INPUTS"
    },
    "start": {
      "title": "START: Cold Supercritical CO₂ Loop"
    },
    "end": {
      "title": "END: Normal Base-Load Operation"
    },
    "optFrame": {
      "label": "OPTIMIZATION ENVELOPE (P2–P8) · Obj: max(W_gross)"
    },
    "constraints": {
      "text": "Continuous Constraints (P1–P10): O₂/CH₄ = 4.00 · 3-Stage Pump Suction = 80.0 bar / 15 °C · Loop Bleed Closed (P0–P8) → Open (P9–P10)"
    },
    "basis_p0": {
      "tag": "P0 · Optimization",
      "obj": "Obj: W_turb = 0",
      "sub": "Motoring (η_is = 0) + preheat"
    },
    "basis_p1": {
      "tag": "P1 · Optimization",
      "obj": "Obj: min(T_in)",
      "sub": ""
    },
    "basis_p28": {
      "tag": "P2–P8 · Optimization",
      "obj": "Obj: max(W_gross)",
      "sub": ""
    },
    "basis_p9": {
      "tag": "P9 · Steady-State",
      "obj": "TIT-Limited",
      "sub": "ASU decoupled base load"
    },
    "basis_p10": {
      "tag": "P10 · Steady-State",
      "obj": "Reference Case",
      "sub": "IEAGHG HBD validated"
    },
    "phase_p0": {
      "title": "P0: Zero-Fuel Motoring & Pre-Heating",
      "bullets": [
        "Fuel = 0 · sCO₂ Pump = IDLE · η_is = 0",
        "Motored Comp (0.9 MW) circulates 224 kg/s @ 223.4 °C"
      ]
    },
    "phase_p1": {
      "title": "P1: Ignition & Synchronization — FSNL (24.7%)",
      "bullets": [
        "Fire CH₄ (O₂/Fuel = 4.00) · Tin = 131.9 °C",
        "Start sCO₂ pump (10.3 MW) · Flow 1,135 kg/s"
      ]
    },
    "phase_p28": {
      "title": "P2–P8: Part-Load Ramp (35%–95% Fuel)",
      "bullets": [
        "Ramp fuel; CO₂ Loop Bleed = CLOSED",
        "61.2 bar plateau (P2–P5) → P_exh step-down (P6–P8)",
        "W_gross: 64 → 492 MW · Peak 68.7% @ P6"
      ]
    },
    "phase_p9": {
      "title": "P9: Base Load — ASU Decoupled",
      "bullets": [
        "Hold T_in = 1,150 °C (105.7% fuel)",
        "OPEN CO₂ Bleed (= Fuel + O₂ = 81.2 kg/s)"
      ]
    },
    "phase_p10": {
      "title": "P10: Base Load — Design Point",
      "bullets": [
        "T_dil lifts 679.5 → 720.0 °C (−5.4% fuel)",
        "Lower Diffuser P_exh → 31.2 bar · Texh 775 °C",
        "583.2 MW Gross · 76.0% Efficiency"
      ]
    },
    "gate_1": {
      "question": "Supercritical (75 bar, 223 °C) ready?",
      "yesLabel": "Yes",
      "noLabel": "No: Hold heating"
    },
    "gate_2": {
      "question": "Synchronized at FSNL (W_gross = 0)?",
      "yesLabel": "Yes",
      "noLabel": "No: Change Fuel Flow"
    },
    "gate_3": {
      "question": "T_in reaches 1,150 °C ceiling?",
      "yesLabel": "Yes",
      "noLabel": "No: Step fuel (+10%)"
    },
    "gate_4": {
      "question": "Mass balance steady & ASU ready?",
      "yesLabel": "Yes",
      "noLabel": "No: Hold P9"
    },
    "ext_heat": {
      "title": "External Heat Source",
      "sub": "Pre-heating (3.18 MW) to 223.4 °C"
    },
    "ext_o2": {
      "title": "Stored / Backup O₂",
      "sub": "ASU Decoupled: P1–P9"
    },
    "ext_asu": {
      "title": "ASU Thermal & Online O₂",
      "sub": "+40.5 °C T_dil heat boost"
    }
  }
}/*__FC06_CONFIG_END__*/;
