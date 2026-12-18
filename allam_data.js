/**
 * Allam Cycle sCO2 Startup & ASU Integration Suite — Shared Data Core (Rev3_initial)
 * Works 100% offline (file://) and on GitHub Pages via window.ALLAM_SUITE.
 * Source: Allam Cycle Model - SS Model _Design_FSNL_ASU Decoupled_Part-Load_corrected conditions_Rev3_initial.xlsm
 */
(function (global) {
  'use strict';

  const CONSTANTS = {
    P_MID: 80.0,         // Verified compressor discharge / 3-stage sCO2 pump suction (bar, 15 °C)
    P_IN_REF: 300.0,     // P10 Reference Point turbine inlet pressure (bar)
    T_SUCTION_C: 15.0,   // Pump suction & base intercooler temperature (°C)
    LHV_CH4: 50009.0,    // Methane lower heating value (kJ/kg)
    O2_FUEL_RATIO: 4.0,  // Stoichiometric O2/CH4 mass ratio
    ETA_GEN: 0.98,       // Generator / motor electrical efficiency (S135, S137)
    FLOW_COEFFS: [0.002617, 0.002681, 0.003750, 0.005398, 0.007959, 0.011221],
    PUMP_IC12_DH_KJKG: 13.8767, // 140 bar pump intercooling Δh (h_out,1 - h_in,2 -> 15 °C)
    PUMP_IC23_DH_KJKG: 16.0137  // 245 bar pump intercooling Δh (h_out,2 - h_in,3 -> 15 °C)
  };

  // Literature / Reference 6-Stage Profile (from workbook reference columns)
  const REF_PROFILE = {
    key: 'ref',
    short: 'Ref (Lit.)',
    label: 'Reference Profile (Literature / HBD)',
    p:  [305.0, 230.0, 159.0, 107.0, 72.0, 46.0, 34.0],
    t:  [1150.0, 1108.0, 1041.0, 973.0, 905.0, 838.0, 740.0],
    pr: [1.326, 1.447, 1.486, 1.486, 1.565, 1.725]
  };

  // Exact Cached CoolProp Values across Phases P0–P10 (Rev3_initial.xlsm)
  const RAW_PHASES = [
    {
      p: 0, sheet: 'Zero fuel flow', mode: 'Zero Fuel flow', regime: 'P0', cond: '0%',
      fuelRatio: 0.0000, fuel: 0.000, o2: 0.000, qInMW: 0.000,
      tin: 223.425, pin: 75.000, pMax: 80.000,
      s6OutT: 220.797, s6OutP: 68.711, texh: 229.104, pexh: 74.622,
      turbMechMW: 0.000, compMW: 0.904, grossMW: -0.886, eff: null,
      pumpShaftMW: 0.000, pumpMW: 0.000, wFuelCompMW: 0.000,
      exhFlow: 224.375, hpFlow: 224.375, coolFlow: 18.151, dilFlow: 206.224,
      tDil: 223.425, tCoolSupply: 223.425, qPreheatMW: 3.183, asuAirFlow: 0.000,
      qCoolerKnockoutMW: 0.000, compExitTempC: 35.79, qCoolerLiquefyMW: 30.563,
      qPumpIC12MW: 0.000, qPumpIC23MW: 0.000, qPumpICTotalMW: 0.000, qHrsTotalMW: 30.563,
      recup: { pHotIn: 74.622, hHotIn: 674.32, hColdIn: 217.57 },
      turbineStages: [
        { stage: 1, pin: 75.000, pout: 72.916, pr: 1.0286, tin: 223.43, tout: 222.28, hin: 666.86, houtAct: 666.86, houtIs: 665.33, sin: 2.3600, eta: 0.00, mass: 206.224, work: 0.000, coolT: 223.43, phi: 0.002617 },
        { stage: 2, pin: 72.916, pout: 70.816, pr: 1.0297, tin: 222.28, tout: 221.68, hin: 666.87, houtAct: 666.87, houtIs: 664.62, sin: 2.3638, eta: 0.00, mass: 209.249, work: 0.000, coolT: 222.29, phi: 0.002681 },
        { stage: 3, pin: 70.816, pout: 69.687, pr: 1.0162, tin: 221.68, tout: 221.22, hin: 666.89, houtAct: 666.89, houtIs: 665.81, sin: 2.3691, eta: 0.00, mass: 212.274, work: 0.000, coolT: 221.71, phi: 0.003750 },
        { stage: 4, pin: 69.687, pout: 69.121, pr: 1.0082, tin: 221.22, tout: 220.98, hin: 666.90, houtAct: 666.90, houtIs: 666.36, sin: 2.3717, eta: 0.00, mass: 215.300, work: 0.000, coolT: 221.25, phi: 0.005398 },
        { stage: 5, pin: 69.121, pout: 68.851, pr: 1.0039, tin: 220.98, tout: 220.86, hin: 666.90, houtAct: 666.90, houtIs: 666.65, sin: 2.3730, eta: 0.00, mass: 218.325, work: 0.000, coolT: 221.01, phi: 0.007959 },
        { stage: 6, pin: 68.851, pout: 68.711, pr: 1.0020, tin: 220.86, tout: 220.80, hin: 666.91, houtAct: 666.91, houtIs: 666.77, sin: 2.3736, eta: 0.00, mass: 221.350, work: 0.000, coolT: 220.89, phi: 0.011221 }
      ],
      compStages: [
        { stage: 1, pin: 74.622, pout: 80.000, pr: 1.0721, tin: 30.98, tout: 35.79, phaseIn: 'supercritical', phaseOut: 'supercritical', mass: 224.375, work: 0.904, qRej: 14.579 }
      ],
      pumpStages: [],
      fuelComp: { pin: 70.0, pout: 80.000, pr: 1.1429, tin: 15.0, tout: 25.54, nStages: 0.091, mass: 0.000, work: 0.000, qRej: 0.000 }
    },
    {
      p: 1, sheet: 'FSNL From Base', mode: 'Full-Speed-No-Load (FSNL)', regime: 'P1', cond: '24.7%',
      fuelRatio: 0.2469, fuel: 3.791, o2: 15.163, qInMW: 189.575,
      tin: 131.902, pin: 147.500, pMax: 152.500,
      s6OutT: 76.785, s6OutP: 58.905, texh: 82.670, pexh: 63.172,
      turbMechMW: 15.430, compMW: 15.430, grossMW: 0.000, eff: 0.00,
      pumpShaftMW: 10.081, pumpMW: 10.287, wFuelCompMW: 0.525,
      exhFlow: 1135.395, hpFlow: 1135.395, coolFlow: 90.316, dilFlow: 1026.125,
      tDil: 57.336, tCoolSupply: 57.336, qPreheatMW: 0.000, asuAirFlow: 0.000,
      qCoolerKnockoutMW: 0.000, compExitTempC: 39.12, qCoolerLiquefyMW: 187.783,
      qPumpIC12MW: 15.756, qPumpIC23MW: 0.000, qPumpICTotalMW: 15.756, qHrsTotalMW: 203.539,
      recup: { pHotIn: 63.172, hHotIn: 510.79, hColdIn: 212.76 },
      turbineStages: [
        { stage: 1, pin: 147.500, pout: 123.690, pr: 1.1925, tin: 131.90, tout: 121.46, hin: 519.07, houtAct: 511.51, houtIs: 510.86, sin: 1.9177, eta: 0.92, mass: 1045.079, work: 7.899, coolT: 130.84, phi: 0.002617 },
        { stage: 2, pin: 123.690, pout: 95.535,  pr: 1.2947, tin: 121.46, tout: 106.26, hin: 511.62, houtAct: 505.72, houtIs: 505.21, sin: 1.9396, eta: 0.92, mass: 1060.132, work: 6.255, coolT: 120.56, phi: 0.002681 },
        { stage: 3, pin: 95.535,  pout: 77.510,  pr: 1.2326, tin: 106.26, tout: 93.59,  hin: 506.15, houtAct: 505.47, houtIs: 505.41, sin: 1.9705, eta: 0.92, mass: 1075.185, work: 0.733, coolT: 105.59, phi: 0.003750 },
        { stage: 4, pin: 77.510,  pout: 67.170,  pr: 1.1539, tin: 93.59,  tout: 84.85,  hin: 505.80, houtAct: 505.51, houtIs: 505.49, sin: 1.9920, eta: 0.92, mass: 1090.237, work: 0.312, coolT: 93.10,  phi: 0.005398 },
        { stage: 5, pin: 67.170,  pout: 61.818,  pr: 1.0866, tin: 84.85,  tout: 79.75,  hin: 505.72, houtAct: 505.72, houtIs: 505.72, sin: 2.0052, eta: 0.92, mass: 1105.290, work: 0.001, coolT: 84.48,  phi: 0.007959 },
        { stage: 6, pin: 61.818,  pout: 58.905,  pr: 1.0495, tin: 79.75,  tout: 76.79,  hin: 505.83, houtAct: 505.63, houtIs: 505.61, sin: 2.0123, eta: 0.92, mass: 1120.342, work: 0.230, coolT: 79.45,  phi: 0.011221 }
      ],
      compStages: [
        { stage: 1, pin: 63.172, pout: 69.489, pr: 1.1000, tin: 24.20, tout: 30.66, phaseIn: 'gas', phaseOut: 'gas', mass: 1135.395, work: 6.144, qRej: 3.635 },
        { stage: 2, pin: 69.489, pout: 80.000, pr: 1.1513, tin: 29.36, tout: 39.12, phaseIn: 'gas', phaseOut: 'supercritical', mass: 1135.395, work: 9.286, qRej: 8.071 }
      ],
      pumpStages: [
        { stage: 1, pin: 80.000,  pout: 140.000, pr: 1.7500, tin: 15.00, tout: 21.12, hin: 232.87, hout: 240.28, sin: 1.0992, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1135.395, work: 8.413, qRej: 15.756 },
        { stage: 2, pin: 140.000, pout: 152.500, pr: 1.0893, tin: 15.00, tout: 16.03, hin: 226.41, hout: 227.88, sin: 1.0536, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1135.395, work: 1.668, qRej: 0.000 }
      ],
      fuelComp: { pin: 70.0, pout: 152.500, pr: 2.1786, tin: 15.0, tout: 76.47, nStages: 0.529, mass: 3.791, work: 0.525, qRej: 0.427 }
    },
    {
      p: 2, sheet: '35% Fuel Flow', mode: 'Part-Load Ramp', regime: 'P2-P8', cond: '35%',
      fuelRatio: 0.3500, fuel: 5.373, o2: 21.494, qInMW: 268.723,
      tin: 272.796, pin: 174.134, pMax: 179.134,
      s6OutT: 180.247, s6OutP: 56.440, texh: 187.872, pexh: 61.150,
      turbMechMW: 83.629, compMW: 18.455, grossMW: 63.870, eff: 23.77,
      pumpShaftMW: 14.330, pumpMW: 14.623, wFuelCompMW: 0.897,
      exhFlow: 1195.100, hpFlow: 1195.100, coolFlow: 94.506, dilFlow: 1073.727,
      tDil: 107.044, tCoolSupply: 107.044, qPreheatMW: 0.000, asuAirFlow: 0.000,
      qCoolerKnockoutMW: 0.000, compExitTempC: 39.94, qCoolerLiquefyMW: 202.829,
      qPumpIC12MW: 16.584, qPumpIC23MW: 0.000, qPumpICTotalMW: 16.584, qHrsTotalMW: 219.413,
      recup: { pHotIn: 61.150, hHotIn: 633.17, hColdIn: 211.90 },
      turbineStages: [
        { stage: 1, pin: 174.134, pout: 143.771, pr: 1.2112, tin: 272.80, tout: 256.35, hin: 698.42, houtAct: 682.27, houtIs: 680.87, sin: 2.2699, eta: 0.92, mass: 1100.594, work: 17.776, coolT: 270.46, phi: 0.002617 },
        { stage: 2, pin: 143.771, pout: 107.175, pr: 1.3415, tin: 256.35, tout: 231.90, hin: 682.47, houtAct: 661.50, houtIs: 659.68, sin: 2.2803, eta: 0.92, mass: 1116.345, work: 23.404, coolT: 254.27, phi: 0.002681 },
        { stage: 3, pin: 107.175, pout: 82.966,  pr: 1.2918, tin: 231.90, tout: 210.96, hin: 661.95, houtAct: 646.58, houtIs: 645.24, sin: 2.2958, eta: 0.92, mass: 1132.096, work: 17.405, coolT: 230.18, phi: 0.003750 },
        { stage: 4, pin: 82.966,  pout: 68.516,  pr: 1.2109, tin: 210.96, tout: 195.59, hin: 646.94, houtAct: 635.98, houtIs: 635.03, sin: 2.3079, eta: 0.92, mass: 1147.847, work: 12.573, coolT: 209.55, phi: 0.005398 },
        { stage: 5, pin: 68.516,  pout: 60.768,  pr: 1.1275, tin: 195.59, tout: 186.06, hin: 636.23, houtAct: 629.66, houtIs: 629.09, sin: 2.3163, eta: 0.92, mass: 1163.598, work: 7.645,  coolT: 194.41, phi: 0.007959 },
        { stage: 6, pin: 60.768,  pout: 56.440,  pr: 1.0767, tin: 186.06, tout: 180.25, hin: 629.81, houtAct: 625.72, houtIs: 625.36, sin: 2.3211, eta: 0.92, mass: 1179.349, work: 4.827,  coolT: 185.02, phi: 0.011221 }
      ],
      compStages: [
        { stage: 1, pin: 61.150, pout: 67.265, pr: 1.1000, tin: 22.80, tout: 29.22, phaseIn: 'gas', phaseOut: 'gas', mass: 1195.100, work: 6.437, qRej: 2.941 },
        { stage: 2, pin: 67.265, pout: 80.000, pr: 1.1893, tin: 27.94, tout: 39.94, phaseIn: 'gas', phaseOut: 'supercritical', mass: 1195.100, work: 12.019, qRej: 8.100 }
      ],
      pumpStages: [
        { stage: 1, pin: 80.000,  pout: 140.000, pr: 1.7500, tin: 15.00, tout: 21.12, hin: 232.87, hout: 240.28, sin: 1.0992, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1195.100, work: 8.855, qRej: 16.584 },
        { stage: 2, pin: 140.000, pout: 179.134, pr: 1.2795, tin: 15.00, tout: 18.17, hin: 226.41, hout: 230.99, sin: 1.0536, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1195.100, work: 5.475, qRej: 0.000 }
      ],
      fuelComp: { pin: 70.0, pout: 179.134, pr: 2.5591, tin: 15.0, tout: 89.18, nStages: 0.638, mass: 5.373, work: 0.897, qRej: 0.739 }
    },
    {
      p: 3, sheet: '45% Fuel Flow', mode: 'Part-Load Ramp', regime: 'P2-P8', cond: '45%',
      fuelRatio: 0.4500, fuel: 6.909, o2: 27.635, qInMW: 345.501,
      tin: 486.203, pin: 203.344, pMax: 208.344,
      s6OutT: 348.473, s6OutP: 55.766, texh: 358.927, pexh: 61.150,
      turbMechMW: 166.145, compMW: 18.574, grossMW: 144.620, eff: 41.86,
      pumpShaftMW: 18.495, pumpMW: 18.873, wFuelCompMW: 1.339,
      exhFlow: 1202.778, hpFlow: 1202.778, coolFlow: 94.506, dilFlow: 1073.729,
      tDil: 242.439, tCoolSupply: 242.439, qPreheatMW: 0.000, asuAirFlow: 0.000,
      qCoolerKnockoutMW: 0.000, compExitTempC: 39.94, qCoolerLiquefyMW: 204.132,
      qPumpIC12MW: 16.691, qPumpIC23MW: 0.000, qPumpICTotalMW: 16.691, qHrsTotalMW: 220.823,
      recup: { pHotIn: 61.150, hHotIn: 823.39, hColdIn: 211.28 },
      turbineStages: [
        { stage: 1, pin: 203.344, pout: 166.539, pr: 1.2210, tin: 486.20, tout: 463.49, hin: 955.72, houtAct: 929.56, houtIs: 927.28, sin: 2.6378, eta: 0.92, mass: 1108.273, work: 28.998, coolT: 482.79, phi: 0.002617 },
        { stage: 2, pin: 166.539, pout: 121.584, pr: 1.3698, tin: 463.49, tout: 428.97, hin: 929.87, houtAct: 892.11, houtIs: 888.82, sin: 2.6439, eta: 0.92, mass: 1124.024, work: 42.448, coolT: 460.43, phi: 0.002681 },
        { stage: 3, pin: 121.584, pout: 91.083,  pr: 1.3349, tin: 428.97, tout: 398.33, hin: 892.67, houtAct: 860.96, houtIs: 858.20, sin: 2.6535, eta: 0.92, mass: 1139.774, work: 36.148, coolT: 426.43, phi: 0.003750 },
        { stage: 4, pin: 91.083,  pout: 72.244,  pr: 1.2608, tin: 398.33, tout: 374.46, hin: 861.44, houtAct: 837.20, houtIs: 835.09, sin: 2.6617, eta: 0.92, mass: 1155.525, work: 28.014, coolT: 396.24, phi: 0.005398 },
        { stage: 5, pin: 72.244,  pout: 61.781,  pr: 1.1694, tin: 374.46, tout: 358.67, hin: 837.56, houtAct: 821.80, houtIs: 820.42, sin: 2.6680, eta: 0.92, mass: 1171.276, work: 18.467, coolT: 372.71, phi: 0.007959 },
        { stage: 6, pin: 61.781,  pout: 55.766,  pr: 1.1079, tin: 358.67, tout: 348.47, hin: 822.02, houtAct: 811.85, houtIs: 810.97, sin: 2.6721, eta: 0.92, mass: 1187.027, work: 12.070, coolT: 357.15, phi: 0.011221 }
      ],
      compStages: [
        { stage: 1, pin: 61.150, pout: 67.265, pr: 1.1000, tin: 22.80, tout: 29.22, phaseIn: 'gas', phaseOut: 'gas', mass: 1202.778, work: 6.478, qRej: 2.960 },
        { stage: 2, pin: 67.265, pout: 80.000, pr: 1.1893, tin: 27.94, tout: 39.94, phaseIn: 'gas', phaseOut: 'supercritical', mass: 1202.778, work: 12.096, qRej: 8.152 }
      ],
      pumpStages: [
        { stage: 1, pin: 80.000,  pout: 140.000, pr: 1.7500, tin: 15.00, tout: 21.12, hin: 232.87, hout: 240.28, sin: 1.0992, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1202.778, work: 8.912, qRej: 16.691 },
        { stage: 2, pin: 140.000, pout: 208.344, pr: 1.4882, tin: 15.00, tout: 20.41, hin: 226.41, hout: 234.37, sin: 1.0536, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1202.778, work: 9.583, qRej: 0.000 }
      ],
      fuelComp: { pin: 70.0, pout: 208.344, pr: 2.9763, tin: 15.0, tout: 101.10, nStages: 0.741, mass: 6.909, work: 1.339, qRej: 1.117 }
    },
    {
      p: 4, sheet: '55% Fuel flow', mode: 'Part-Load Ramp', regime: 'P2-P8', cond: '55%',
      fuelRatio: 0.5500, fuel: 8.444, o2: 33.776, qInMW: 422.279,
      tin: 649.886, pin: 230.746, pMax: 235.746,
      s6OutT: 474.450, s6OutP: 55.409, texh: 487.022, pexh: 61.150,
      turbMechMW: 242.086, compMW: 19.291, grossMW: 218.339, eff: 51.70,
      pumpShaftMW: 23.148, pumpMW: 23.620, wFuelCompMW: 1.822,
      exhFlow: 1249.220, hpFlow: 1249.220, coolFlow: 97.642, dilFlow: 1109.358,
      tDil: 369.050, tCoolSupply: 369.050, qPreheatMW: 0.000, asuAirFlow: 0.000,
      qCoolerKnockoutMW: 0.000, compExitTempC: 39.94, qCoolerLiquefyMW: 212.014,
      qPumpIC12MW: 17.335, qPumpIC23MW: 0.000, qPumpICTotalMW: 17.335, qHrsTotalMW: 229.349,
      recup: { pHotIn: 61.150, hHotIn: 971.54, hColdIn: 210.94 },
      turbineStages: [
        { stage: 1, pin: 230.746, pout: 188.089, pr: 1.2268, tin: 649.89, tout: 622.72, hin: 1158.47, houtAct: 1124.95, houtIs: 1122.03, sin: 2.8544, eta: 0.92, mass: 1151.578, work: 38.602, coolT: 645.97, phi: 0.002617 },
        { stage: 2, pin: 188.089, pout: 135.545, pr: 1.3877, tin: 622.72, tout: 580.82, hin: 1125.34, houtAct: 1075.25, houtIs: 1070.90, sin: 2.8594, eta: 0.92, mass: 1167.852, work: 58.500, coolT: 619.23, phi: 0.002681 },
        { stage: 3, pin: 135.545, pout: 99.283,  pr: 1.3652, tin: 580.82, tout: 542.54, hin: 1075.94, houtAct: 1031.78, houtIs: 1027.95, sin: 2.8675, eta: 0.92, mass: 1184.126, work: 52.283, coolT: 577.95, phi: 0.003750 },
        { stage: 4, pin: 99.283,  pout: 76.312,  pr: 1.3010, tin: 542.54, tout: 511.26, hin: 1032.40, houtAct: 996.97,  houtIs: 993.89,  sin: 2.8749, eta: 0.92, mass: 1200.399, work: 42.530, coolT: 540.22, phi: 0.005398 },
        { stage: 5, pin: 76.312,  pout: 63.172,  pr: 1.2080, tin: 511.26, tout: 489.37, hin: 997.45,  houtAct: 973.01,  houtIs: 970.89,  sin: 2.8809, eta: 0.92, mass: 1216.673, work: 29.737, coolT: 509.39, phi: 0.007959 },
        { stage: 6, pin: 63.172,  pout: 55.409,  pr: 1.1401, tin: 489.37, tout: 474.45, hin: 973.34,  houtAct: 956.77,  houtIs: 955.32,  sin: 2.8851, eta: 0.92, mass: 1232.946, work: 20.433, coolT: 487.80, phi: 0.011221 }
      ],
      compStages: [
        { stage: 1, pin: 61.150, pout: 67.265, pr: 1.1000, tin: 22.80, tout: 29.22, phaseIn: 'gas', phaseOut: 'gas', mass: 1249.220, work: 6.728, qRej: 3.074 },
        { stage: 2, pin: 67.265, pout: 80.000, pr: 1.1893, tin: 27.94, tout: 39.94, phaseIn: 'gas', phaseOut: 'supercritical', mass: 1249.220, work: 12.563, qRej: 8.467 }
      ],
      pumpStages: [
        { stage: 1, pin: 80.000,  pout: 140.000, pr: 1.7500, tin: 15.00, tout: 21.12, hin: 232.87, hout: 240.28, sin: 1.0992, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1249.220, work: 9.256, qRej: 17.335 },
        { stage: 2, pin: 140.000, pout: 235.746, pr: 1.6839, tin: 15.00, tout: 22.43, hin: 226.41, hout: 237.53, sin: 1.0536, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1249.220, work: 13.892, qRej: 0.000 }
      ],
      fuelComp: { pin: 70.0, pout: 235.746, pr: 3.3678, tin: 15.0, tout: 110.86, nStages: 0.825, mass: 8.444, work: 1.822, qRej: 1.541 }
    },
    {
      p: 5, sheet: '65% Fuel Flow', mode: 'Part-Load Ramp', regime: 'P2-P8', cond: '65%',
      fuelRatio: 0.6500, fuel: 9.979, o2: 39.917, qInMW: 499.057,
      tin: 903.568, pin: 260.526, pMax: 265.526,
      s6OutT: 673.122, s6OutP: 55.006, texh: 689.036, pexh: 61.150,
      turbMechMW: 348.757, compMW: 19.410, grossMW: 322.760, eff: 64.67,
      pumpShaftMW: 27.477, pumpMW: 28.037, wFuelCompMW: 2.365,
      exhFlow: 1256.899, hpFlow: 1256.899, coolFlow: 97.642, dilFlow: 1109.360,
      tDil: 592.879, tCoolSupply: 400.000, qPreheatMW: 0.000, asuAirFlow: 0.000,
      qCoolerKnockoutMW: 0.000, compExitTempC: 39.94, qCoolerLiquefyMW: 213.317,
      qPumpIC12MW: 17.442, qPumpIC23MW: 20.128, qPumpICTotalMW: 37.569, qHrsTotalMW: 250.886,
      recup: { pHotIn: 61.150, hHotIn: 1215.80, hColdIn: 210.79 },
      turbineStages: [
        { stage: 1, pin: 260.526, pout: 211.642, pr: 1.2310, tin: 903.57, tout: 869.94, hin: 1484.63, houtAct: 1440.41, houtIs: 1436.57, sin: 3.1420, eta: 0.92, mass: 1159.257, work: 51.265, coolT: 896.60, phi: 0.002617 },
        { stage: 2, pin: 211.642, pout: 151.025, pr: 1.4014, tin: 869.94, tout: 817.50, hin: 1440.90, houtAct: 1372.98, houtIs: 1367.08, sin: 3.1460, eta: 0.92, mass: 1175.530, work: 79.836, coolT: 863.52, phi: 0.002681 },
        { stage: 3, pin: 151.025, pout: 108.591, pr: 1.3908, tin: 817.50, tout: 768.41, hin: 1373.81, houtAct: 1311.64, houtIs: 1306.23, sin: 3.1528, eta: 0.92, mass: 1191.804, work: 74.101, coolT: 811.88, phi: 0.003750 },
        { stage: 4, pin: 108.591, pout: 81.088,  pr: 1.3392, tin: 768.41, tout: 726.57, hin: 1312.40, houtAct: 1260.29, houtIs: 1255.76, sin: 3.1594, eta: 0.92, mass: 1208.078, work: 62.948, coolT: 763.51, phi: 0.005398 },
        { stage: 5, pin: 81.088,  pout: 64.883,  pr: 1.2498, tin: 726.57, tout: 695.58, hin: 1260.93, houtAct: 1222.83, houtIs: 1219.52, sin: 3.1651, eta: 0.92, mass: 1224.351, work: 46.638, coolT: 722.29, phi: 0.007959 },
        { stage: 6, pin: 64.883,  pout: 55.006,  pr: 1.1796, tin: 695.58, tout: 673.12, hin: 1223.28, houtAct: 1195.90, houtIs: 1193.52, sin: 3.1695, eta: 0.92, mass: 1240.625, work: 33.969, coolT: 691.75, phi: 0.011221 }
      ],
      compStages: [
        { stage: 1, pin: 61.150, pout: 67.265, pr: 1.1000, tin: 22.80, tout: 29.22, phaseIn: 'gas', phaseOut: 'gas', mass: 1256.899, work: 6.770, qRej: 3.093 },
        { stage: 2, pin: 67.265, pout: 80.000, pr: 1.1893, tin: 27.94, tout: 39.94, phaseIn: 'gas', phaseOut: 'supercritical', mass: 1256.899, work: 12.640, qRej: 8.519 }
      ],
      pumpStages: [
        { stage: 1, pin: 80.000,  pout: 140.000, pr: 1.7500, tin: 15.00, tout: 21.12, hin: 232.87, hout: 240.28, sin: 1.0992, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1256.899, work: 9.313,  qRej: 17.442 },
        { stage: 2, pin: 140.000, pout: 245.000, pr: 1.7500, tin: 15.00, tout: 23.10, hin: 226.41, hout: 238.59, sin: 1.0536, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1256.899, work: 15.310, qRej: 20.128 },
        { stage: 3, pin: 245.000, pout: 265.526, pr: 1.0838, tin: 15.00, tout: 16.30, hin: 222.57, hout: 224.84, sin: 1.0021, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1256.899, work: 2.854,  qRej: 0.000 }
      ],
      fuelComp: { pin: 70.0, pout: 265.526, pr: 3.7932, tin: 15.0, tout: 120.25, nStages: 0.906, mass: 9.979, work: 2.365, qRej: 2.030 }
    },
    {
      p: 6, sheet: '75% Fuel Flow', mode: 'Part-Load Ramp', regime: 'P2-P8', cond: '75%',
      fuelRatio: 0.7500, fuel: 11.515, o2: 46.059, qInMW: 575.835,
      tin: 1022.358, pin: 277.056, pMax: 282.056,
      s6OutT: 751.109, s6OutP: 50.277, texh: 768.334, pexh: 56.021,
      turbMechMW: 429.493, compMW: 26.067, grossMW: 395.357, eff: 68.66,
      pumpShaftMW: 30.352, pumpMW: 30.971, wFuelCompMW: 2.852,
      exhFlow: 1281.599, hpFlow: 1281.599, coolFlow: 99.019, dilFlow: 1125.006,
      tDil: 679.534, tCoolSupply: 400.000, qPreheatMW: 0.000, asuAirFlow: 0.000,
      qCoolerKnockoutMW: 0.000, compExitTempC: 39.74, qCoolerLiquefyMW: 216.253,
      qPumpIC12MW: 17.784, qPumpIC23MW: 20.523, qPumpICTotalMW: 38.307, qHrsTotalMW: 254.560,
      recup: { pHotIn: 56.021, hHotIn: 1314.89, hColdIn: 210.79 },
      turbineStages: [
        { stage: 1, pin: 277.056, pout: 224.312, pr: 1.2351, tin: 1022.36, tout: 985.33, hin: 1641.19, houtAct: 1591.50, houtIs: 1587.17, sin: 3.2563, eta: 0.92, mass: 1182.580, work: 58.765, coolT: 1013.79, phi: 0.002617 },
        { stage: 2, pin: 224.312, pout: 158.535, pr: 1.4149, tin: 985.33,  tout: 926.97, hin: 1592.02, houtAct: 1514.56, houtIs: 1507.83, sin: 3.2601, eta: 0.92, mass: 1199.083, work: 92.880, coolT: 977.38,  phi: 0.002681 },
        { stage: 3, pin: 158.535, pout: 111.903, pr: 1.4167, tin: 926.97,  tout: 871.01, hin: 1515.47, houtAct: 1442.62, houtIs: 1436.28, sin: 3.2666, eta: 0.92, mass: 1215.586, work: 88.559, coolT: 919.91,  phi: 0.003750 },
        { stage: 4, pin: 111.903, pout: 81.005,  pr: 1.3814, tin: 871.01,  tout: 821.23, hin: 1443.48, houtAct: 1379.74, houtIs: 1374.20, sin: 3.2733, eta: 0.92, mass: 1232.089, work: 78.528, coolT: 864.78,  phi: 0.005398 },
        { stage: 5, pin: 81.005,  pout: 62.199,  pr: 1.3023, tin: 821.23,  tout: 781.92, hin: 1380.49, houtAct: 1330.85, houtIs: 1326.53, sin: 3.2794, eta: 0.92, mass: 1248.592, work: 61.991, coolT: 815.73,  phi: 0.007959 },
        { stage: 6, pin: 62.199,  pout: 50.277,  pr: 1.2371, tin: 781.92,  tout: 751.11, hin: 1331.41, houtAct: 1292.86, houtIs: 1289.51, sin: 3.2844, eta: 0.92, mass: 1265.095, work: 48.770, coolT: 777.00,  phi: 0.011221 }
      ],
      compStages: [
        { stage: 1, pin: 56.021, pout: 61.623, pr: 1.1000, tin: 19.05, tout: 25.39, phaseIn: 'gas', phaseOut: 'gas', mass: 1281.599, work: 6.815, qRej: 2.083 },
        { stage: 2, pin: 61.623, pout: 67.786, pr: 1.1000, tin: 24.13, tout: 30.58, phaseIn: 'gas', phaseOut: 'gas', mass: 1281.599, work: 6.934, qRej: 2.695 },
        { stage: 3, pin: 67.786, pout: 80.000, pr: 1.1802, tin: 28.28, tout: 39.74, phaseIn: 'gas', phaseOut: 'supercritical', mass: 1281.599, work: 12.318, qRej: 8.777 }
      ],
      pumpStages: [
        { stage: 1, pin: 80.000,  pout: 140.000, pr: 1.7500, tin: 15.00, tout: 21.12, hin: 232.87, hout: 240.28, sin: 1.0992, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1281.599, work: 9.496,  qRej: 17.784 },
        { stage: 2, pin: 140.000, pout: 245.000, pr: 1.7500, tin: 15.00, tout: 23.10, hin: 226.41, hout: 238.59, sin: 1.0536, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1281.599, work: 15.610, qRej: 20.523 },
        { stage: 3, pin: 245.000, pout: 282.056, pr: 1.1513, tin: 15.00, tout: 17.33, hin: 222.57, hout: 226.67, sin: 1.0021, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1281.599, work: 5.245,  qRej: 0.000 }
      ],
      fuelComp: { pin: 70.0, pout: 282.056, pr: 4.0294, tin: 15.0, tout: 125.02, nStages: 0.947, mass: 11.515, work: 2.852, qRej: 2.469 }
    },
    {
      p: 7, sheet: '85% Fuel Flow', mode: 'Part-Load Ramp', regime: 'P2-P8', cond: '85%',
      fuelRatio: 0.8500, fuel: 13.050, o2: 52.200, qInMW: 652.613,
      tin: 1064.613, pin: 281.665, pMax: 286.665,
      s6OutT: 758.611, s6OutP: 42.279, texh: 775.962, pexh: 47.130,
      turbMechMW: 490.753, compMW: 38.522, grossMW: 443.187, eff: 67.91,
      pumpShaftMW: 31.187, pumpMW: 31.823, wFuelCompMW: 3.270,
      exhFlow: 1289.273, hpFlow: 1289.273, coolFlow: 99.019, dilFlow: 1125.005,
      tDil: 679.535, tCoolSupply: 400.000, qPreheatMW: 0.000, asuAirFlow: 0.000,
      qCoolerKnockoutMW: 0.000, compExitTempC: 39.30, qCoolerLiquefyMW: 214.497,
      qPumpIC12MW: 17.891, qPumpIC23MW: 20.646, qPumpICTotalMW: 38.537, qHrsTotalMW: 253.034,
      recup: { pHotIn: 47.130, hHotIn: 1324.81, hColdIn: 210.79 },
      turbineStages: [
        { stage: 1, pin: 281.665, pout: 227.316, pr: 1.2391, tin: 1064.61, tout: 1026.00, hin: 1697.36, houtAct: 1645.23, houtIs: 1640.70, sin: 3.2957, eta: 0.92, mass: 1190.255, work: 62.041, coolT: 1055.52, phi: 0.002617 },
        { stage: 2, pin: 227.316, pout: 159.193, pr: 1.4279, tin: 1026.00, tout: 964.53,  hin: 1645.78, houtAct: 1563.62, houtIs: 1556.47, sin: 3.2994, eta: 0.92, mass: 1206.758, work: 99.149, coolT: 1017.56, phi: 0.002681 },
        { stage: 3, pin: 159.193, pout: 110.327, pr: 1.4429, tin: 964.53,  tout: 904.21,  hin: 1564.57, houtAct: 1485.43, houtIs: 1478.55, sin: 3.3060, eta: 0.92, mass: 1223.261, work: 96.806, coolT: 957.02,  phi: 0.003750 },
        { stage: 4, pin: 110.327, pout: 77.212,  pr: 1.4289, tin: 904.21,  tout: 848.09,  hin: 1486.36, houtAct: 1414.00, houtIs: 1407.71, sin: 3.3129, eta: 0.92, mass: 1239.764, work: 89.710, coolT: 897.59,  phi: 0.005398 },
        { stage: 5, pin: 77.212,  pout: 56.290,  pr: 1.3717, tin: 848.09,  tout: 800.35,  hin: 1414.85, houtAct: 1354.16, houtIs: 1348.89, sin: 3.3196, eta: 0.92, mass: 1256.267, work: 76.236, coolT: 842.28,  phi: 0.007959 },
        { stage: 6, pin: 56.290,  pout: 42.279,  pr: 1.3314, tin: 800.35,  tout: 758.61,  hin: 1354.86, houtAct: 1302.37, houtIs: 1297.81, sin: 3.3255, eta: 0.92, mass: 1272.770, work: 66.811, coolT: 795.23,  phi: 0.011221 }
      ],
      compStages: [
        { stage: 1, pin: 47.130, pout: 51.843, pr: 1.1000, tin: 15.00, tout: 21.26, phaseIn: 'gas', phaseOut: 'gas', mass: 1289.273, work: 6.761, qRej: 2.356 },
        { stage: 2, pin: 51.843, pout: 57.027, pr: 1.1000, tin: 16.79, tout: 23.08, phaseIn: 'gas', phaseOut: 'gas', mass: 1289.273, work: 6.803, qRej: 1.985 },
        { stage: 3, pin: 57.027, pout: 62.730, pr: 1.1000, tin: 20.80, tout: 27.19, phaseIn: 'gas', phaseOut: 'gas', mass: 1289.273, work: 6.897, qRej: 2.104 },
        { stage: 4, pin: 62.730, pout: 69.002, pr: 1.1000, tin: 24.90, tout: 31.37, phaseIn: 'gas', phaseOut: 'supercritical_gas', mass: 1289.273, work: 6.993, qRej: 2.976 },
        { stage: 5, pin: 69.002, pout: 80.000, pr: 1.1594, tin: 29.05, tout: 39.30, phaseIn: 'gas', phaseOut: 'supercritical', mass: 1289.273, work: 11.068, qRej: 9.065 }
      ],
      pumpStages: [
        { stage: 1, pin: 80.000,  pout: 140.000, pr: 1.7500, tin: 15.00, tout: 21.12, hin: 232.87, hout: 240.28, sin: 1.0992, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1289.273, work: 9.553,  qRej: 17.891 },
        { stage: 2, pin: 140.000, pout: 245.000, pr: 1.7500, tin: 15.00, tout: 23.10, hin: 226.41, hout: 238.59, sin: 1.0536, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1289.273, work: 15.704, qRej: 20.646 },
        { stage: 3, pin: 245.000, pout: 286.665, pr: 1.1701, tin: 15.00, tout: 17.62, hin: 222.57, hout: 227.17, sin: 1.0021, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1289.273, work: 5.930,  qRej: 0.000 }
      ],
      fuelComp: { pin: 70.0, pout: 286.665, pr: 4.0952, tin: 15.0, tout: 126.30, nStages: 0.958, mass: 13.050, work: 3.270, qRej: 2.837 }
    },
    {
      p: 8, sheet: '95% Fuel Flow', mode: 'Part-Load Ramp', regime: 'P2-P8', cond: '95%',
      fuelRatio: 0.9500, fuel: 14.585, o2: 58.341, qInMW: 729.391,
      tin: 1106.146, pin: 286.701, pMax: 291.701,
      s6OutT: 765.821, s6OutP: 35.874, texh: 783.294, pexh: 40.004,
      turbMechMW: 552.483, compMW: 50.502, grossMW: 491.941, eff: 67.45,
      pumpShaftMW: 32.090, pumpMW: 32.745, wFuelCompMW: 3.700,
      exhFlow: 1296.950, hpFlow: 1296.950, coolFlow: 99.019, dilFlow: 1125.005,
      tDil: 679.535, tCoolSupply: 400.000, qPreheatMW: 0.000, asuAirFlow: 0.000,
      qCoolerKnockoutMW: 0.000, compExitTempC: 41.02, qCoolerLiquefyMW: 226.671,
      qPumpIC12MW: 17.997, qPumpIC23MW: 20.769, qPumpICTotalMW: 38.766, qHrsTotalMW: 265.437,
      recup: { pHotIn: 40.004, hHotIn: 1334.29, hColdIn: 210.81 },
      turbineStages: [
        { stage: 1, pin: 286.701, pout: 230.884, pr: 1.2417, tin: 1106.15, tout: 1066.13, hin: 1752.80, houtAct: 1698.48, houtIs: 1693.75, sin: 3.3329, eta: 0.92, mass: 1197.931, work: 65.074,  coolT: 1096.55, phi: 0.002617 },
        { stage: 2, pin: 230.884, pout: 160.678, pr: 1.4369, tin: 1066.13, tout: 1001.98, hin: 1699.04, houtAct: 1612.74, houtIs: 1605.24, sin: 3.3366, eta: 0.92, mass: 1214.434, work: 104.804, coolT: 1057.20, phi: 0.002681 },
        { stage: 3, pin: 160.678, pout: 109.899, pr: 1.4621, tin: 1001.98, tout: 938.00,  hin: 1613.73, houtAct: 1529.19, houtIs: 1521.84, sin: 3.3432, eta: 0.92, mass: 1230.937, work: 104.064, coolT: 994.02,  phi: 0.003750 },
        { stage: 4, pin: 109.899, pout: 74.899,  pr: 1.4673, tin: 938.00,  tout: 876.43,  hin: 1530.17, houtAct: 1450.24, houtIs: 1443.29, sin: 3.3503, eta: 0.92, mass: 1247.440, work: 99.703,  coolT: 930.97,  phi: 0.005398 },
        { stage: 5, pin: 74.899,  pout: 52.068,  pr: 1.4385, tin: 876.43,  tout: 820.60,  hin: 1451.17, houtAct: 1379.78, houtIs: 1373.57, sin: 3.3574, eta: 0.92, mass: 1263.944, work: 90.242,  coolT: 870.29,  phi: 0.007959 },
        { stage: 6, pin: 52.068,  pout: 35.874,  pr: 1.4514, tin: 820.60,  tout: 765.82,  hin: 1380.61, houtAct: 1311.41, houtIs: 1305.40, sin: 3.3642, eta: 0.92, mass: 1280.447, work: 88.595,  coolT: 815.25,  phi: 0.011221 }
      ],
      compStages: [
        { stage: 1, pin: 40.004, pout: 44.004, pr: 1.1000, tin: 15.00, tout: 21.26, phaseIn: 'gas', phaseOut: 'gas', mass: 1296.950, work: 6.801, qRej: 3.321 },
        { stage: 2, pin: 44.004, pout: 48.405, pr: 1.1000, tin: 15.00, tout: 21.26, phaseIn: 'gas', phaseOut: 'gas', mass: 1296.950, work: 6.801, qRej: 2.800 },
        { stage: 3, pin: 48.405, pout: 53.245, pr: 1.1000, tin: 15.00, tout: 21.26, phaseIn: 'gas', phaseOut: 'gas', mass: 1296.950, work: 6.801, qRej: 2.198 },
        { stage: 4, pin: 53.245, pout: 58.570, pr: 1.1000, tin: 17.90, tout: 24.22, phaseIn: 'gas', phaseOut: 'gas', mass: 1296.950, work: 6.870, qRej: 1.992 },
        { stage: 5, pin: 58.570, pout: 64.427, pr: 1.1000, tin: 21.94, tout: 28.35, phaseIn: 'gas', phaseOut: 'gas', mass: 1296.950, work: 6.965, qRej: 2.250 },
        { stage: 6, pin: 64.427, pout: 80.000, pr: 1.2417, tin: 26.06, tout: 41.02, phaseIn: 'gas', phaseOut: 'supercritical', mass: 1296.950, work: 16.264, qRej: 8.449 }
      ],
      pumpStages: [
        { stage: 1, pin: 80.000,  pout: 140.000, pr: 1.7500, tin: 15.00, tout: 21.12, hin: 232.87, hout: 240.28, sin: 1.0992, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1296.950, work: 9.610,  qRej: 17.997 },
        { stage: 2, pin: 140.000, pout: 245.000, pr: 1.7500, tin: 15.00, tout: 23.10, hin: 226.41, hout: 238.59, sin: 1.0536, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1296.950, work: 15.797, qRej: 20.769 },
        { stage: 3, pin: 245.000, pout: 291.701, pr: 1.1906, tin: 15.00, tout: 17.93, hin: 222.57, hout: 227.73, sin: 1.0021, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1296.950, work: 6.683,  qRej: 0.000 }
      ],
      fuelComp: { pin: 70.0, pout: 291.701, pr: 4.1672, tin: 15.0, tout: 127.67, nStages: 0.970, mass: 14.585, work: 3.700, qRej: 3.219 }
    },
    {
      p: 9, sheet: 'ASU Decoupled - 106% Fuel Flow', mode: 'Base Load - ASU Decoupled', regime: 'P9', cond: '105.7%',
      fuelRatio: 1.0570, fuel: 16.236, o2: 64.942, qInMW: 811.922,
      tin: 1150.000, pin: 293.071, pMax: 298.071,
      s6OutT: 790.801, s6OutP: 34.290, texh: 808.694, pexh: 38.262,
      turbMechMW: 591.954, compMW: 50.773, grossMW: 530.358, eff: 65.32,
      pumpShaftMW: 31.236, pumpMW: 31.873, wFuelCompMW: 4.181,
      exhFlow: 1308.908, hpFlow: 1227.730, coolFlow: 102.724, dilFlow: 1125.006,
      tDil: 679.535, tCoolSupply: 400.000, qPreheatMW: 0.000, asuAirFlow: 0.000,
      qCoolerKnockoutMW: 49.238, compExitTempC: 39.75, qCoolerLiquefyMW: 207.170,
      qPumpIC12MW: 17.037, qPumpIC23MW: 19.660, qPumpICTotalMW: 36.697, qHrsTotalMW: 293.105,
      recup: { pHotIn: 38.262, hHotIn: 1366.33, hColdIn: 228.43 },
      turbineStages: [
        { stage: 1, pin: 293.071, pout: 235.944, pr: 1.2421, tin: 1150.00, tout: 1108.85, hin: 1811.59, houtAct: 1755.40, houtIs: 1750.52, sin: 3.3704, eta: 0.92, mass: 1206.184, work: 67.771,  coolT: 1139.50, phi: 0.002617 },
        { stage: 2, pin: 235.944, pout: 163.972, pr: 1.4389, tin: 1108.85, tout: 1042.74, hin: 1755.99, houtAct: 1666.43, houtIs: 1658.64, sin: 3.3740, eta: 0.92, mass: 1223.305, work: 109.558, coolT: 1099.06, phi: 0.002681 },
        { stage: 3, pin: 163.972, pout: 111.752, pr: 1.4673, tin: 1042.74, tout: 976.47,  hin: 1667.47, houtAct: 1579.23, houtIs: 1571.55, sin: 3.3806, eta: 0.92, mass: 1240.425, work: 109.461, coolT: 1033.99, phi: 0.003750 },
        { stage: 4, pin: 111.752, pout: 75.542,  pr: 1.4793, tin: 976.47,  tout: 912.00,  hin: 1580.26, houtAct: 1495.93, houtIs: 1488.59, sin: 3.3877, eta: 0.92, mass: 1257.546, work: 106.059, coolT: 968.73,  phi: 0.005398 },
        { stage: 5, pin: 75.542,  pout: 51.645,  pr: 1.4627, tin: 912.00,  tout: 852.23,  hin: 1496.93, houtAct: 1419.91, houtIs: 1413.21, sin: 3.3949, eta: 0.92, mass: 1274.667, work: 98.171,  coolT: 905.22,  phi: 0.007959 },
        { stage: 6, pin: 51.645,  pout: 34.290,  pr: 1.5061, tin: 852.23,  tout: 790.80,  hin: 1420.82, houtAct: 1342.69, houtIs: 1335.90, sin: 3.4020, eta: 0.92, mass: 1291.787, work: 100.934, coolT: 846.32,  phi: 0.011221 }
      ],
      compStages: [
        { stage: 1, pin: 38.262, pout: 42.088, pr: 1.1000, tin: 15.00, tout: 21.26, phaseIn: 'gas', phaseOut: 'gas', mass: 1227.730, work: 6.438, qRej: 3.345 },
        { stage: 2, pin: 42.088, pout: 46.297, pr: 1.1000, tin: 15.00, tout: 21.26, phaseIn: 'gas', phaseOut: 'gas', mass: 1227.730, work: 6.438, qRej: 2.892 },
        { stage: 3, pin: 46.297, pout: 50.926, pr: 1.1000, tin: 15.00, tout: 21.26, phaseIn: 'gas', phaseOut: 'gas', mass: 1227.730, work: 6.438, qRej: 2.353 },
        { stage: 4, pin: 50.926, pout: 56.019, pr: 1.1000, tin: 16.05, tout: 22.33, phaseIn: 'gas', phaseOut: 'gas', mass: 1227.730, work: 6.462, qRej: 1.904 },
        { stage: 5, pin: 56.019, pout: 61.621, pr: 1.1000, tin: 20.05, tout: 26.41, phaseIn: 'gas', phaseOut: 'gas', mass: 1227.730, work: 6.551, qRej: 1.949 },
        { stage: 6, pin: 61.621, pout: 67.783, pr: 1.1000, tin: 24.13, tout: 30.58, phaseIn: 'gas', phaseOut: 'gas', mass: 1227.730, work: 6.642, qRej: 2.582 },
        { stage: 7, pin: 67.783, pout: 80.000, pr: 1.1802, tin: 28.27, tout: 39.75, phaseIn: 'gas', phaseOut: 'supercritical', mass: 1227.730, work: 11.803, qRej: 8.407 }
      ],
      pumpStages: [
        { stage: 1, pin: 80.000,  pout: 140.000, pr: 1.7500, tin: 15.00, tout: 21.12, hin: 232.87, hout: 240.28, sin: 1.0992, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1227.730, work: 9.097,  qRej: 17.037 },
        { stage: 2, pin: 140.000, pout: 245.000, pr: 1.7500, tin: 15.00, tout: 23.10, hin: 226.41, hout: 238.59, sin: 1.0536, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1227.730, work: 14.954, qRej: 19.660 },
        { stage: 3, pin: 245.000, pout: 298.071, pr: 1.2166, tin: 15.00, tout: 18.31, hin: 222.57, hout: 228.43, sin: 1.0021, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1227.730, work: 7.185,  qRej: 0.000 }
      ],
      fuelComp: { pin: 70.0, pout: 298.071, pr: 4.2581, tin: 15.0, tout: 129.38, nStages: 0.984, mass: 16.236, work: 4.181, qRej: 3.649 }
    },
    {
      p: 10, sheet: 'Design Case test', mode: 'Base Load - Reference Point', regime: 'P10', cond: '100%',
      fuelRatio: 1.0000, fuel: 15.353, o2: 61.411, qInMW: 767.780,
      tin: 1149.515, pin: 300.000, pMax: 305.000,
      s6OutT: 757.664, s6OutP: 27.990, texh: 775.000, pexh: 31.213,
      turbMechMW: 661.579, compMW: 66.467, grossMW: 583.210, eff: 75.96,
      pumpShaftMW: 33.138, pumpMW: 33.814, wFuelCompMW: 4.016,
      exhFlow: 1341.491, hpFlow: 1264.726, coolFlow: 102.312, dilFlow: 1162.415,
      tDil: 720.000, tCoolSupply: 400.000, qPreheatMW: 0.000, asuAirFlow: 267.006,
      qCoolerKnockoutMW: 45.040, compExitTempC: 40.07, qCoolerLiquefyMW: 215.484,
      qPumpIC12MW: 17.550, qPumpIC23MW: 20.253, qPumpICTotalMW: 37.803, qHrsTotalMW: 298.327,
      recup: { pHotIn: 31.213, hHotIn: 1324.23, hColdIn: 229.19 },
      turbineStages: [
        { stage: 1, pin: 300.000, pout: 241.068, pr: 1.2445, tin: 1149.51, tout: 1107.99, hin: 1811.08, houtAct: 1754.35, houtIs: 1749.42, sin: 3.3653, eta: 0.92, mass: 1239.179, work: 70.293,  coolT: 1139.34, phi: 0.002617 },
        { stage: 2, pin: 241.068, pout: 166.673, pr: 1.4464, tin: 1107.99, tout: 1040.95, hin: 1754.94, houtAct: 1664.11, houtIs: 1656.21, sin: 3.3690, eta: 0.92, mass: 1256.231, work: 114.101, coolT: 1098.50, phi: 0.002681 },
        { stage: 3, pin: 166.673, pout: 112.380, pr: 1.4831, tin: 1040.95, tout: 972.92,  hin: 1665.14, houtAct: 1574.58, houtIs: 1566.71, sin: 3.3756, eta: 0.92, mass: 1273.283, work: 115.302, coolT: 1032.48, phi: 0.003750 },
        { stage: 4, pin: 112.380, pout: 74.226,  pr: 1.5140, tin: 972.92,  tout: 904.89,  hin: 1575.63, houtAct: 1486.72, houtIs: 1478.99, sin: 3.3829, eta: 0.92, mass: 1290.335, work: 114.718, coolT: 965.45,  phi: 0.005398 },
        { stage: 5, pin: 74.226,  pout: 48.282,  pr: 1.5373, tin: 904.89,  tout: 837.86,  hin: 1487.76, houtAct: 1401.57, houtIs: 1394.08, sin: 3.3906, eta: 0.92, mass: 1307.387, work: 112.682, coolT: 898.39,  phi: 0.007959 },
        { stage: 6, pin: 48.282,  pout: 27.990,  pr: 1.7250, tin: 837.86,  tout: 757.66,  hin: 1402.58, houtAct: 1301.04, houtIs: 1292.21, sin: 3.3986, eta: 0.92, mass: 1324.439, work: 134.483, coolT: 832.29,  phi: 0.011221 }
      ],
      compStages: [
        { stage: 1, pin: 31.213, pout: 34.334, pr: 1.1000, tin: 15.00, tout: 21.26, phaseIn: 'gas', phaseOut: 'gas', mass: 1264.726, work: 6.632, qRej: 4.205 },
        { stage: 2, pin: 34.334, pout: 37.767, pr: 1.1000, tin: 15.00, tout: 21.26, phaseIn: 'gas', phaseOut: 'gas', mass: 1264.726, work: 6.632, qRej: 3.883 },
        { stage: 3, pin: 37.767, pout: 41.544, pr: 1.1000, tin: 15.00, tout: 21.26, phaseIn: 'gas', phaseOut: 'gas', mass: 1264.726, work: 6.632, qRej: 3.503 },
        { stage: 4, pin: 41.544, pout: 45.698, pr: 1.1000, tin: 15.00, tout: 21.26, phaseIn: 'gas', phaseOut: 'gas', mass: 1264.726, work: 6.632, qRej: 3.048 },
        { stage: 5, pin: 45.698, pout: 50.268, pr: 1.1000, tin: 15.00, tout: 21.26, phaseIn: 'gas', phaseOut: 'gas', mass: 1264.726, work: 6.632, qRej: 2.504 },
        { stage: 6, pin: 50.268, pout: 55.295, pr: 1.1000, tin: 15.00, tout: 21.26, phaseIn: 'gas', phaseOut: 'gas', mass: 1264.726, work: 6.632, qRej: 1.929 },
        { stage: 7, pin: 55.295, pout: 60.824, pr: 1.1000, tin: 19.50, tout: 25.85, phaseIn: 'gas', phaseOut: 'gas', mass: 1264.726, work: 6.736, qRej: 1.979 },
        { stage: 8, pin: 60.824, pout: 66.907, pr: 1.1000, tin: 23.56, tout: 30.01, phaseIn: 'gas', phaseOut: 'gas', mass: 1264.726, work: 6.829, qRej: 2.506 },
        { stage: 9, pin: 66.907, pout: 80.000, pr: 1.1957, tin: 27.70, tout: 40.07, phaseIn: 'gas', phaseOut: 'supercritical', mass: 1264.726, work: 13.108, qRej: 8.516 }
      ],
      pumpStages: [
        { stage: 1, pin: 80.000,  pout: 140.000, pr: 1.7500, tin: 15.00, tout: 21.12, hin: 232.87, hout: 240.28, sin: 1.0992, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1264.726, work: 9.371,  qRej: 17.550 },
        { stage: 2, pin: 140.000, pout: 245.000, pr: 1.7500, tin: 15.00, tout: 23.10, hin: 226.41, hout: 238.59, sin: 1.0536, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1264.726, work: 15.405, qRej: 20.253 },
        { stage: 3, pin: 245.000, pout: 305.000, pr: 1.2449, tin: 15.00, tout: 18.74, hin: 222.57, hout: 229.19, sin: 1.0021, eta: 0.92, phaseIn: 'supercritical_liquid', phaseOut: 'supercritical_liquid', mass: 1264.726, work: 8.362,  qRej: 0.000 }
      ],
      fuelComp: { pin: 70.0, pout: 305.000, pr: 4.3571, tin: 15.0, tout: 131.19, nStages: 1.000, mass: 15.353, work: 4.016, qRej: 3.518 }
    }
  ];

  // Sheet 15: 1-Block Boundary Values Comparison vs. IEAGHG HBD
  const IEAGHG_BOUNDARY = [
    { id: 'qin',     name: 'Total Energy Input',              short: 'Energy Input',  cat: 'energy', catLabel: 'Fuel & Energy', unit: 'MW',    isFlow: false, model: 767.780,     hbd: 768.187,   note: 'Matches HBD within 0.05%; higher CH₄ LHV offsets lower fuel mass flow.' },
    { id: 'lhv',     name: 'Fuel LHV',                        short: 'Fuel LHV',      cat: 'energy', catLabel: 'Fuel & Energy', unit: 'kJ/kg', isFlow: false, model: 50009.0,     hbd: 46502.0,   note: 'Pure CH₄ basis (50,009 kJ/kg) vs. IEAGHG natural gas mixture (46,502 kJ/kg).' },
    { id: 'fuel',    name: 'Fuel Mass Flow',                  short: 'Fuel Flow',     cat: 'energy', catLabel: 'Fuel & Energy', unit: 'kg/h',  isFlow: true,  model: 55270.228,   hbd: 59470.0,   note: 'Lower mass flow by −7.1% directly compensates for +7.5% higher pure-CH₄ LHV.' },
    { id: 'tin',     name: 'Turbine Inlet Temperature',       short: 'Turbine Tin',   cat: 'temp',   catLabel: 'Temperatures',  unit: '°C',    isFlow: false, model: 1149.515,    hbd: 1150.0,    note: 'Exact 1,150 °C TIT design ceiling match (−0.485 °C solver residual).' },
    { id: 'tdil',    name: 'Combustion Coolant (Diluent) T',  short: 'Diluent Tdil',  cat: 'temp',   catLabel: 'Temperatures',  unit: '°C',    isFlow: false, model: 720.0,       hbd: 720.0,     note: 'Exact 720 °C recuperated diluent boundary match (0.00% deviation).' },
    { id: 'tcool',   name: 'Turbine Cooling Temperature',     short: 'Cooling Temp',  cat: 'temp',   catLabel: 'Temperatures',  unit: '°C',    isFlow: false, model: 400.0,       hbd: 400.0,     note: 'Exact 400 °C (673.15 K) blade coolant boundary match (0.00% deviation).' },
    { id: 'texh',    name: 'Turbine Exhaust Temperature',     short: 'Turbine Texh',  cat: 'temp',   catLabel: 'Temperatures',  unit: '°C',    isFlow: false, model: 775.0,       hbd: 740.0,     note: 'Warmer by +35 °C (+4.7%) due to lower 400 °C cooling flow and pure-CO₂ working fluid.' },
    { id: 'pmax',    name: 'NG Compressor Discharge P',       short: 'NG Comp. Pmax', cat: 'press',  catLabel: 'Pressures',     unit: 'bar',   isFlow: false, model: 305.0,       hbd: 305.0,     note: 'Exact 305 bar high-pressure discharge match (+5 bar above turbine inlet).' },
    { id: 'pcc',     name: 'Combustion Inlet Pressure',       short: 'Combustor Pin', cat: 'press',  catLabel: 'Pressures',     unit: 'bar',   isFlow: false, model: 303.0,       hbd: 303.0,     note: 'Exact 303 bar combustor inlet match (2 bar header drop from 305 bar).' },
    { id: 'pin',     name: 'Turbine Inlet Pressure',          short: 'Turbine Pin',   cat: 'press',  catLabel: 'Pressures',     unit: 'bar',   isFlow: false, model: 300.0,       hbd: 300.0,     note: 'Exact 300 bar turbine inlet design boundary match (3 bar combustor ΔP).' },
    { id: 'pexh',    name: 'Turbine Exhaust Pressure',        short: 'Turbine Pexh',  cat: 'press',  catLabel: 'Pressures',     unit: 'bar',   isFlow: false, model: 31.213,      hbd: 34.0,      note: '−2.79 bar (−8.2%) post-diffuser pressure from 6-stage turbine PR calibration.' },
    { id: 'o2',      name: 'Oxygen Flow',                     short: 'O₂ Flow',       cat: 'flow',   catLabel: 'Mass Flows',    unit: 'kg/h',  isFlow: true,  model: 221080.913,  hbd: 221390.0,  note: 'Near-exact −0.14% match; stoichiometric O₂/CH₄ = 4.00 aligns with HBD heat release.' },
    { id: 'combgas', name: 'Combustion Gas from Combustor',   short: 'Combustor Gas', cat: 'flow',   catLabel: 'Mass Flows',    unit: 'kg/h',  isFlow: true,  model: 4461044.873, hbd: 4552820.0, note: 'Within −2.0% of IEAGHG HBD; reflects pure-CO₂ enthalpy balance at 1,150 °C TIT.' },
    { id: 'air',     name: 'Air Flow (ASU)',                  short: 'ASU Air Flow',  cat: 'flow',   catLabel: 'Mass Flows',    unit: 'kg/h',  isFlow: true,  model: 961221.363,  hbd: 994250.0,  note: 'Within −3.3% of HBD; tracks O₂ recovery efficiency assumed in ASU block.' },
    { id: 'exh',     name: 'Total Turbine Exhaust Flow',      short: 'Exhaust Flow',  cat: 'flow',   catLabel: 'Mass Flows',    unit: 'kg/h',  isFlow: true,  model: 4829366.297, hbd: 5074570.0, note: 'Within −4.8%; 63% of the gap stems directly from the lower turbine cooling flow.' },
    { id: 'cool',    name: 'Turbine Cooling Flow',            short: 'Cooling Flow',  cat: 'flow',   catLabel: 'Mass Flows',    unit: 'kg/h',  isFlow: true,  model: 368321.424,  hbd: 521750.0,  note: 'Model fixes 7.6% cooling-to-exhaust ratio vs. 10.3% in HBD (largest single offset).' }
  ];

  // Sheet 14: 1200 MW 2-Block Allam Cycle Plant Calibration (excluding CO2 emissions)
  const PLANT_CALIBRATION_1200 = {
    units: 2,
    ambientC: 15,
    summary: {
      fuelFlowKgs: 30.706,
      turbMechMW: 1323.158,
      co2CompMechMW: 132.934,
      turbGrossElecMW: 1190.224,
      co2CompElecMW: 67.628,
      asuMW: 154.788,
      gasCompMW: 8.032,
      utilitiesAuxMW: 29.0,
      plantNetMW: 930.776,
      turbNetEffPct: 71.56,
      plantNetEffPct: 58.87
    },
    comparison: [
      { id: 'grossElec', label: 'Turbine Gross Output (Elec.)', unit: 'MW', thisWork: 1190.224, netPowerIEAGHG: 1298.3, amecFWI: 1068.0 },
      { id: 'co2Comp',   label: 'Total CO₂ Compression Work',   unit: 'MW', thisWork: 200.562,  netPowerIEAGHG: 201.8,  amecFWI: 197.9  },
      { id: 'asu',       label: 'ASU & Oxygen Compression',     unit: 'MW', thisWork: 154.788,  netPowerIEAGHG: 162.2,  amecFWI: 170.7  },
      { id: 'gasComp',   label: 'Natural Gas Compressor Load',  unit: 'MW', thisWork: 8.032,    netPowerIEAGHG: null,   amecFWI: 8.6    },
      { id: 'auxTotal',  label: 'Total Auxiliary Consumption',  unit: 'MW', thisWork: 363.382,  netPowerIEAGHG: 364.0,  amecFWI: 377.2  },
      { id: 'utilAux',   label: 'Utilities Auxiliary Load',     unit: 'MW', thisWork: 29.000,   netPowerIEAGHG: 15.5,   amecFWI: 29.0   },
      { id: 'plantNet',  label: 'Plant Net Electrical Output',  unit: 'MW', thisWork: 930.776,  netPowerIEAGHG: 905.1,  amecFWI: 854.4  },
      { id: 'plantEff',  label: 'Plant Net Efficiency (LHV)',   unit: '%',  thisWork: 58.865,   netPowerIEAGHG: 58.8,   amecFWI: 55.4   }
    ]
  };

  function toFiniteNum(v) {
    if (v === null || v === undefined || typeof v === 'boolean') return null;
    if (typeof v === 'string') {
      const s = v.trim();
      if (!s || s.startsWith('#')) return null;
      const n = Number(s);
      return Number.isFinite(n) ? n : null;
    }
    return (typeof v === 'number' && Number.isFinite(v)) ? v : null;
  }

  function normalizePowerMW(rawVal) {
    const n = toFiniteNum(rawVal);
    if (n === null) return null;
    const absN = Math.abs(n);
    if (absN > 1e5) return n / 1e6; // W -> MW
    if (absN > 1e3) return n / 1e3; // kW -> MW
    return n;                       // already MW
  }

  function normalizeTempC(rawVal) {
    const n = toFiniteNum(rawVal);
    if (n === null) return null;
    if (n > 150) return n - 273.15; // K -> °C
    return n;                       // already °C
  }

  function enrichPhases(rawList) {
    const p10Ref = rawList.find(r => r.p === 10) || rawList[rawList.length - 1];
    const pInRef = p10Ref ? p10Ref.pin : CONSTANTS.P_IN_REF;
    const grossRef = p10Ref ? p10Ref.grossMW : 583.21;

    return rawList.map(r => {
      const totalCompMW = Number((r.compMW + r.pumpMW).toFixed(3));
      const compSharePct = totalCompMW > 0 ? Number(((r.compMW / totalCompMW) * 100).toFixed(1)) : 0;
      const pumpSharePct = totalCompMW > 0 ? Number(((r.pumpMW / totalCompMW) * 100).toFixed(1)) : 0;
      const dP_comp = Number(Math.max(0, CONSTANTS.P_MID - r.pexh).toFixed(3));
      const dP_pump = Number(Math.max(0, r.pin - CONSTANTS.P_MID).toFixed(3));
      const PR_comp = r.pexh > 0 ? Number((CONSTANTS.P_MID / r.pexh).toFixed(3)) : 1.0;
      const PR_pump = Number((r.pin / CONSTANTS.P_MID).toFixed(3));
      const PR_turb = r.pexh > 0 ? Number((r.pin / r.pexh).toFixed(2)) : 1.0;
      const PR_s6   = r.s6OutP > 0 ? Number((r.pin / r.s6OutP).toFixed(2)) : PR_turb;
      const pinRefRatio = Number((r.pin / pInRef).toFixed(3));
      const pumpPenalty = dP_pump > 0 ? r.pumpMW / dP_pump : 0;
      const compPenalty = dP_comp > 0 ? r.compMW / dP_comp : 0;
      const deltaT = Number((r.tin - r.texh).toFixed(2));
      const deltaT_s6 = Number((r.tin - r.s6OutT).toFixed(2));
      const deltaP = Number((r.pin - r.pexh).toFixed(3));
      const wExpMW = Number((r.grossMW + r.compMW).toFixed(3));
      const netOfPumpMW = Number((r.grossMW - r.pumpMW).toFixed(3));
      const bwrPct = (r.p >= 2 && wExpMW > 0) ? Number(((totalCompMW / wExpMW) * 100).toFixed(1)) : null;
      const extraction = Number((r.exhFlow - r.hpFlow).toFixed(3));
      const reactantTotal = Number((r.fuel + r.o2).toFixed(3));
      const o2ToFuel = r.fuel > 0 ? Number((r.o2 / r.fuel).toFixed(2)) : null;
      const sfc = r.grossMW > 0 ? Number(((r.fuel * 3600) / r.grossMW).toFixed(1)) : null;
      const loadPct = grossRef > 0 ? Number(((r.grossMW / grossRef) * 100).toFixed(1)) : 0;
      const compQRejTotalMW = Number((r.compStages || []).reduce((a, s) => a + (s.qRej || 0), 0).toFixed(3));
      const activeCompStages = (r.compStages || []).length;
      const activePumpStages = (r.pumpStages || []).length;

      // External Heat Rejection System (HRS) — 3 active streams only (no comp/fuel double-counting)
      const rawPumpStages = Array.isArray(r.pumpStages) ? r.pumpStages : [];
      const derivedIC12 = (rawPumpStages.length >= 2 && rawPumpStages[0].hout > 0 && rawPumpStages[1].hin > 0)
        ? Math.max(0, (rawPumpStages[0].mass * (rawPumpStages[0].hout - rawPumpStages[1].hin)) / 1000)
        : 0;
      const derivedIC23 = (rawPumpStages.length >= 3 && rawPumpStages[1].hout > 0 && rawPumpStages[2].hin > 0)
        ? Math.max(0, (rawPumpStages[1].mass * (rawPumpStages[1].hout - rawPumpStages[2].hin)) / 1000)
        : 0;

      const qPumpIC12MW = Number((toFiniteNum(r.qPumpIC12MW) ?? derivedIC12).toFixed(3));
      const qPumpIC23MW = Number((toFiniteNum(r.qPumpIC23MW) ?? derivedIC23).toFixed(3));
      const qPumpICTotalMW = Number((toFiniteNum(r.qPumpICTotalMW) ?? (qPumpIC12MW + qPumpIC23MW)).toFixed(3));

      const pumpStages = rawPumpStages.map((s, idx) => {
        const hasNextActive = idx + 1 < rawPumpStages.length;
        const stageDefaultQ = idx === 0 && hasNextActive
          ? qPumpIC12MW
          : (idx === 1 && hasNextActive ? qPumpIC23MW : 0);
        const stageQ = toFiniteNum(s.qRej);
        return {
          ...s,
          qRej: Number((stageQ !== null ? stageQ : stageDefaultQ).toFixed(3))
        };
      });

      const lastComp = (r.compStages && r.compStages.length) ? r.compStages[r.compStages.length - 1] : null;
      const compExitTempC = Number((toFiniteNum(r.compExitTempC) ?? (lastComp ? lastComp.tout : 0)).toFixed(2));
      const qCoolerKnockoutMW = Number(Math.max(0, toFiniteNum(r.qCoolerKnockoutMW) ?? 0).toFixed(3));
      const qCoolerLiquefyMW = Number(Math.max(0, toFiniteNum(r.qCoolerLiquefyMW) ?? 0).toFixed(3));
      const qHrsTotalMW = Number((toFiniteNum(r.qHrsTotalMW) ?? (qCoolerKnockoutMW + qCoolerLiquefyMW + qPumpICTotalMW)).toFixed(3));

      return {
        ...r,
        pumpStages,
        totalCompMW, compSharePct, pumpSharePct,
        dP_comp, dP_pump, PR_comp, PR_pump, PR_turb, PR_s6, pinRefRatio,
        pumpPenalty, compPenalty, deltaT, deltaT_s6, deltaP,
        wExpMW, netOfPumpMW, bwrPct, extraction, reactantTotal, o2ToFuel,
        sfc, loadPct, compQRejTotalMW, activeCompStages, activePumpStages,
        qCoolerKnockoutMW, compExitTempC, qCoolerLiquefyMW,
        qPumpIC12MW, qPumpIC23MW, qPumpICTotalMW, qHrsTotalMW
      };
    });
  }

  // Parse a freshly uploaded allam_dashboard_data.json (v4 extractor output) into ALLAM_SUITE format
  function fromExtractedJson(jsonObj) {
    if (!jsonObj || !jsonObj.phases) throw new Error('Invalid allam_dashboard_data.json: missing phases block.');

    const sheetSpecs = [
      { p: 0,  key: 'Zero fuel flow',                 mode: 'Zero Fuel flow',              regime: 'P0',    cond: '0%'     },
      { p: 1,  key: 'FSNL From Base',                 mode: 'Full-Speed-No-Load (FSNL)',   regime: 'P1',    cond: '24.7%'  },
      { p: 2,  key: '35% Fuel Flow',                  mode: 'Part-Load Ramp',              regime: 'P2-P8', cond: '35%'    },
      { p: 3,  key: '45% Fuel Flow',                  mode: 'Part-Load Ramp',              regime: 'P2-P8', cond: '45%'    },
      { p: 4,  key: '55% Fuel flow',                  mode: 'Part-Load Ramp',              regime: 'P2-P8', cond: '55%'    },
      { p: 5,  key: '65% Fuel Flow',                  mode: 'Part-Load Ramp',              regime: 'P2-P8', cond: '65%'    },
      { p: 6,  key: '75% Fuel Flow',                  mode: 'Part-Load Ramp',              regime: 'P2-P8', cond: '75%'    },
      { p: 7,  key: '85% Fuel Flow',                  mode: 'Part-Load Ramp',              regime: 'P2-P8', cond: '85%'    },
      { p: 8,  key: '95% Fuel Flow',                  mode: 'Part-Load Ramp',              regime: 'P2-P8', cond: '95%'    },
      { p: 9,  key: 'ASU Decoupled - 106% Fuel Flow', mode: 'Base Load - ASU Decoupled',   regime: 'P9',    cond: '105.7%' },
      { p: 10, key: 'Design Case test',               mode: 'Base Load - Reference Point', regime: 'P10',   cond: '100%'   }
    ];

    const findBottomVal = (rows, coord) => {
      if (!Array.isArray(rows)) return null;
      const re = new RegExp(`\\b${coord}:([^|\\]]+)`);
      for (let i = 0; i < rows.length; i++) {
        const m = re.exec(rows[i]);
        if (m) return toFiniteNum(m[1]);
      }
      return null;
    };

    const parsedRaw = sheetSpecs.map((spec, idx) => {
      const base = RAW_PHASES[idx];
      const sh = jsonObj.phases[spec.key];
      if (!sh || !sh.kpi) return JSON.parse(JSON.stringify(base));

      const k = sh.kpi, c = sh.combustor || {}, bRows = sh.bottom_summary_rows || [];
      const hrs = sh.heat_rejection || sh.hrs || {};
      const hrsRows = []
        .concat(Array.isArray(bRows) ? bRows : [])
        .concat(Array.isArray(sh.heat_rejection_rows) ? sh.heat_rejection_rows : [])
        .concat(Array.isArray(sh.cooler_rows) ? sh.cooler_rows : []);

      const ts = (sh.turbine_stages || []).map((s, si) => ({
        stage: s.stage || (si + 1),
        pin: Number((s.pin_bar ?? base.turbineStages[si].pin).toFixed(3)),
        pout: Number((s.pout_bar ?? base.turbineStages[si].pout).toFixed(3)),
        pr: Number((s.pr ?? base.turbineStages[si].pr).toFixed(4)),
        tin: Number((s.tin_c ?? base.turbineStages[si].tin).toFixed(2)),
        tout: Number((s.tout_c ?? base.turbineStages[si].tout).toFixed(2)),
        hin: Number((s.hin_kjkg ?? base.turbineStages[si].hin).toFixed(2)),
        houtAct: Number((s.hout_actual_kjkg ?? base.turbineStages[si].houtAct).toFixed(2)),
        houtIs: Number((s.hout_is_kjkg ?? base.turbineStages[si].houtIs).toFixed(2)),
        sin: Number((s.sin_kjkgk ?? base.turbineStages[si].sin).toFixed(4)),
        eta: Number((s.eta_is ?? base.turbineStages[si].eta).toFixed(3)),
        mass: Number((s.mass_kgs ?? base.turbineStages[si].mass).toFixed(3)),
        work: Number((s.work_mw ?? base.turbineStages[si].work).toFixed(3)),
        coolT: Number((s.cool_t_c ?? base.turbineStages[si].coolT).toFixed(2)),
        phi: s.flow_coeff ?? CONSTANTS.FLOW_COEFFS[si]
      }));

      const cs = (sh.main_co2_compressor_stages || [])
        .filter(s => {
          const w = toFiniteNum(s.work_mw);
          const nStg = toFiniteNum(s.n_stages);
          return (nStg !== null && nStg > 0) || (w !== null && w > 0);
        })
        .map(s => ({
          stage: s.stage,
          pin: Number((toFiniteNum(s.pin_bar) || 0).toFixed(3)),
          pout: Number((toFiniteNum(s.pout_bar) || 0).toFixed(3)),
          pr: Number((toFiniteNum(s.pr) || 1).toFixed(4)),
          tin: Number((toFiniteNum(s.tin_c) || 15).toFixed(2)),
          tout: Number((toFiniteNum(s.tout_c) || 15).toFixed(2)),
          phaseIn: s.phase_in || 'gas',
          phaseOut: s.phase_out || 'gas',
          mass: Number((toFiniteNum(s.mass_kgs) || 0).toFixed(3)),
          work: Number((toFiniteNum(s.work_mw) || 0).toFixed(3)),
          qRej: Number((toFiniteNum(s.q_rej_mw) || 0).toFixed(3))
        }));

      // Filter active pump stages only, ignoring inactive or Excel-error cells
      const rawActivePumpStages = (sh.co2_pump_stages || [])
        .filter(s => {
          const w = toFiniteNum(s.work_mw);
          const m = toFiniteNum(s.mass_kgs);
          const pin = toFiniteNum(s.pin_bar);
          const pout = toFiniteNum(s.pout_bar);
          return w !== null && w > 0 && m !== null && m > 0 && pin !== null && pin > 0 && pout !== null && pout > pin;
        })
        .sort((a, b) => (a.stage || 0) - (b.stage || 0));

      // Compute active-stage pump intercooling Q = m * (h_out,k - h_in,k+1) / 1000
      // Counted only when BOTH stage k and stage k+1 are active (no pump aftercooler)
      let rawIC12 = 0;
      let rawIC23 = 0;
      const ps = rawActivePumpStages.map((s, si) => {
        const nextS = rawActivePumpStages[si + 1];
        const mRaw = toFiniteNum(s.mass_kgs) || 0;
        const hinRaw = toFiniteNum(s.hin_kjkg);
        const houtRaw = toFiniteNum(s.hout_kjkg);
        let stageQRaw = 0;

        if (nextS && (nextS.stage === (s.stage || si + 1) + 1)) {
          const nextHinRaw = toFiniteNum(nextS.hin_kjkg);
          if (houtRaw !== null && nextHinRaw !== null && houtRaw > nextHinRaw) {
            stageQRaw = (mRaw * (houtRaw - nextHinRaw)) / 1000.0;
          } else if (si === 0) {
            stageQRaw = (mRaw * CONSTANTS.PUMP_IC12_DH_KJKG) / 1000.0;
          } else if (si === 1) {
            stageQRaw = (mRaw * CONSTANTS.PUMP_IC23_DH_KJKG) / 1000.0;
          }
        }
        if (si === 0) rawIC12 = stageQRaw;
        if (si === 1) rawIC23 = stageQRaw;

        return {
          stage: s.stage || (si + 1),
          pin: Number((toFiniteNum(s.pin_bar) || 0).toFixed(3)),
          pout: Number((toFiniteNum(s.pout_bar) || 0).toFixed(3)),
          pr: Number((toFiniteNum(s.pr) || 1).toFixed(4)),
          tin: Number((toFiniteNum(s.tin_c) || 15).toFixed(2)),
          tout: Number((toFiniteNum(s.tout_c) || 15).toFixed(2)),
          hin: Number((hinRaw || 0).toFixed(2)),
          hout: Number((houtRaw || 0).toFixed(2)),
          sin: Number((toFiniteNum(s.sin_kjkgk) || 0).toFixed(4)),
          eta: Number((toFiniteNum(s.eta_is) || 0.92).toFixed(2)),
          phaseIn: s.phase_in || 'supercritical_liquid',
          phaseOut: s.phase_out || 'supercritical_liquid',
          mass: Number(mRaw.toFixed(3)),
          work: Number((toFiniteNum(s.work_mw) || 0).toFixed(3)),
          qRej: Number(stageQRaw.toFixed(3))
        };
      });

      const fc0 = (sh.fuel_compressor_stages || [])[0] || {};
      const s135 = findBottomVal(bRows, 'S135');
      const s136 = findBottomVal(bRows, 'S136');
      const s137 = findBottomVal(bRows, 'S137');
      const s154 = findBottomVal(bRows, 'S154');
      const s156 = findBottomVal(bRows, 'S156');
      const s157 = findBottomVal(bRows, 'S157');

      // Read N184 (Pass 1 Knockout), N188 (Comp Exit Temp), N191 (Pass 2 80-bar Liquefaction)
      const n184Raw = hrs.q_cooler_knockout_mw ?? hrs.n184_mw ?? k.q_cooler_knockout_mw ?? findBottomVal(hrsRows, 'N184');
      const n188Raw = hrs.comp_exit_temp_c ?? hrs.n188_c ?? k.comp_exit_temp_c ?? findBottomVal(hrsRows, 'N188');
      const n191Raw = hrs.q_cooler_liquefy_mw ?? hrs.n191_mw ?? k.q_cooler_liquefy_mw ?? findBottomVal(hrsRows, 'N191');

      const n184MW = normalizePowerMW(n184Raw);
      const n188C  = normalizeTempC(n188Raw);
      const n191MW = normalizePowerMW(n191Raw);

      const qCoolerKnockoutMW = Number((n184MW !== null && n184MW > 0 ? n184MW : base.qCoolerKnockoutMW).toFixed(3));
      const lastCompTout = cs.length ? cs[cs.length - 1].tout : base.compExitTempC;
      const compExitTempC = Number((n188C !== null && n188C >= -50 && n188C <= 150 ? n188C : lastCompTout).toFixed(2));
      const qCoolerLiquefyMW = Number((n191MW !== null && n191MW > 0 ? n191MW : base.qCoolerLiquefyMW).toFixed(3));

      const qPumpIC12MW = Number(rawIC12.toFixed(3));
      const qPumpIC23MW = Number(rawIC23.toFixed(3));
      const qPumpICTotalMW = Number((rawIC12 + rawIC23).toFixed(3));
      const qHrsTotalMW = Number((qCoolerKnockoutMW + qCoolerLiquefyMW + qPumpICTotalMW).toFixed(3));

      const turbMechMW = Number((k.sum_turb_mw ?? base.turbMechMW).toFixed(3));
      const compMW = Number((k.sum_co2_comp_mw ?? base.compMW).toFixed(3));
      const grossMW = s135 !== null ? Number((s135 / 1e6).toFixed(3)) : Number(((turbMechMW - compMW) * CONSTANTS.ETA_GEN).toFixed(3));
      const pumpShaftMW = Number((k.sum_co2_pump_mw ?? base.pumpShaftMW).toFixed(3));
      const pumpMW = s137 !== null ? Number((s137 / 1e6).toFixed(3)) : Number((pumpShaftMW / CONSTANTS.ETA_GEN).toFixed(3));
      const eff = spec.p === 0 ? null : (s136 !== null ? Number((s136 * 100).toFixed(2)) : (k.heat_input_mw > 0 ? Number(((grossMW / k.heat_input_mw) * 100).toFixed(2)) : null));
      const s6 = ts[5] || base.turbineStages[5];
      const pexh = s154 !== null ? Number((s154 / 1e5).toFixed(3)) : (cs[0] ? cs[0].pin : base.pexh);
      const texh = spec.p === 9 ? base.texh : Number((k.tex_c ?? base.texh).toFixed(3));
      const pMax = fc0.pout_bar ? Number(fc0.pout_bar.toFixed(3)) : Number(((k.tip_bar || base.pin) + 5).toFixed(3));

      return {
        p: spec.p, sheet: spec.key, mode: spec.mode, regime: spec.regime,
        cond: spec.p === 1 ? `${((k.fuel_ratio || 0.2469) * 100).toFixed(1)}%` : spec.cond,
        fuelRatio: spec.p === 0 ? 0 : Number((k.fuel_ratio ?? base.fuelRatio).toFixed(4)),
        fuel: spec.p === 0 ? 0 : Number((k.fuel_kgs ?? base.fuel).toFixed(3)),
        o2: spec.p === 0 ? 0 : Number((k.o2_kgs ?? base.o2).toFixed(3)),
        qInMW: spec.p === 0 ? 0 : Number((k.heat_input_mw ?? base.qInMW).toFixed(3)),
        tin: Number((k.tit_c ?? base.tin).toFixed(3)),
        pin: Number((k.tip_bar ?? base.pin).toFixed(3)),
        pMax,
        s6OutT: Number(s6.tout.toFixed(3)),
        s6OutP: Number(s6.pout.toFixed(3)),
        texh,
        pexh,
        turbMechMW, compMW, grossMW, eff, pumpShaftMW, pumpMW,
        wFuelCompMW: spec.p === 0 ? 0 : Number((k.sum_fuel_comp_mw ?? base.wFuelCompMW).toFixed(3)),
        exhFlow: Number((k.turb_exh_kgs ?? base.exhFlow).toFixed(3)),
        hpFlow: Number((k.hp_co2_kgs ?? base.hpFlow).toFixed(3)),
        coolFlow: Number((k.co2_cooling_kgs ?? base.coolFlow).toFixed(3)),
        dilFlow: Number((c.m_diluent_total_kgs ?? base.dilFlow).toFixed(3)),
        tDil: Number((k.t_diluent_in_c ?? base.tDil).toFixed(3)),
        tCoolSupply: Number((k.t_cooling_supply_c ?? base.tCoolSupply).toFixed(3)),
        qPreheatMW: spec.p === 0 ? Number(((sh.solver && sh.solver.q_imbalance_mw) || base.qPreheatMW).toFixed(3)) : 0,
        asuAirFlow: spec.p === 10 ? base.asuAirFlow : 0,
        qCoolerKnockoutMW, compExitTempC, qCoolerLiquefyMW,
        qPumpIC12MW, qPumpIC23MW, qPumpICTotalMW, qHrsTotalMW,
        recup: {
          pHotIn: pexh,
          hHotIn: s156 !== null ? Number((s156 / 1e3).toFixed(2)) : base.recup.hHotIn,
          hColdIn: s157 !== null ? Number((s157 / 1e3).toFixed(2)) : base.recup.hColdIn
        },
        turbineStages: ts,
        compStages: cs,
        pumpStages: ps,
        fuelComp: {
          pin: Number((fc0.pin_bar ?? 70).toFixed(1)),
          pout: pMax,
          pr: Number((fc0.pr ?? (pMax / 70)).toFixed(4)),
          tin: Number((fc0.tin_c ?? 15).toFixed(1)),
          tout: Number((fc0.tout_c ?? base.fuelComp.tout).toFixed(2)),
          nStages: Number((fc0.n_stages ?? base.fuelComp.nStages).toFixed(3)),
          mass: spec.p === 0 ? 0 : Number((fc0.mass_kgs ?? base.fuel).toFixed(3)),
          work: spec.p === 0 ? 0 : Number((fc0.work_mw ?? base.wFuelCompMW).toFixed(3)),
          qRej: spec.p === 0 ? 0 : Number((fc0.q_rej_mw ?? base.fuelComp.qRej).toFixed(3))
        }
      };
    });

    return {
      meta: {
        workbook: jsonObj.workbook || 'Imported JSON Workbook',
        revision: 'Live JSON Import',
        importedAt: new Date().toISOString()
      },
      constants: CONSTANTS,
      refProfile: REF_PROFILE,
      phases: enrichPhases(parsedRaw),
      ieaghgBoundary: IEAGHG_BOUNDARY,
      plantCalibration1200: PLANT_CALIBRATION_1200
    };
  }

  function exportChartsCSV(phasesList, includeS6) {
    const list = phasesList || suite.phases;
    const labels = {
      0: 'Zero Fuel flow',
      1: 'Full-Speed-No-Load (FSNL)',
      9: 'Base Load - ASU Decoupled',
      10: 'Base Load - Reference Conditions'
    };
    const header = includeS6
      ? ',Phase,Fuel flow ratio to reference case,Fuel mass flow (kg/s),Oxygen mass flow (kg/s),Turbine inlet temperature (°C),Turbine inlet pressure (bar),S6 exit temperature (°C),Diffuser exit temperature (°C),S6 exit pressure (bar),Diffuser exit pressure (bar),Turbine electrical output (MW),Turbine electrical efficiency (%),Mechanical CO2 compressor work (MW),Electrical CO2 pump work (MW),Turbine exhaust flow (kg/s),High pressure CO2 flow (kg/s)'
      : ',Phase,Fuel flow ratio to reference case,Fuel mass flow (kg/s),Oxygen mass flow (kg/s),Turbine inlet temperature (°C),Turbine inlet pressure (bar),Turbine exhaust temperature (°C),Turbine exhaust pressure (bar),Turbine electrical output (MW),Turbine electrical efficiency (%),Mechanical CO2 compressor work (MW),Electrical CO2 pump work (MW),Turbine exhaust flow (kg/s),High pressure CO2 flow (kg/s)';

    const rows = list.map(d => {
      const lbl = labels[d.p] || '';
      const effStr = d.eff === null ? '' : d.eff.toFixed(2);
      if (includeS6) {
        return [
          lbl, d.p, d.fuelRatio.toFixed(3), d.fuel.toFixed(3), d.o2.toFixed(3),
          d.tin.toFixed(2), d.pin.toFixed(3), d.s6OutT.toFixed(2), d.texh.toFixed(2),
          d.s6OutP.toFixed(3), d.pexh.toFixed(3), d.grossMW.toFixed(3), effStr,
          d.compMW.toFixed(3), d.pumpMW.toFixed(3), d.exhFlow.toFixed(3), d.hpFlow.toFixed(3)
        ].join(',');
      }
      return [
        lbl, d.p, d.fuelRatio.toFixed(3), d.fuel.toFixed(3), d.o2.toFixed(3),
        d.tin.toFixed(2), d.pin.toFixed(3), d.texh.toFixed(2), d.pexh.toFixed(3),
        d.grossMW.toFixed(3), effStr, d.compMW.toFixed(3), d.pumpMW.toFixed(3),
        d.exhFlow.toFixed(3), d.hpFlow.toFixed(3)
      ].join(',');
    });
    return [header].concat(rows).join('\n');
  }

  const suite = {
    meta: {
      workbook: 'Allam Cycle Model - SS Model _Design_FSNL_ASU Decoupled_Part-Load_corrected conditions_Rev3_initial.xlsm',
      revision: 'Rev3_initial',
      updatedAt: '2026-12-18'
    },
    constants: CONSTANTS,
    refProfile: REF_PROFILE,
    phases: enrichPhases(RAW_PHASES),
    ieaghgBoundary: IEAGHG_BOUNDARY,
    plantCalibration1200: PLANT_CALIBRATION_1200,
    enrichPhases,
    fromExtractedJson,
    exportChartsCSV
  };

  global.ALLAM_SUITE = suite;
})(window);