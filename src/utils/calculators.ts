/**
 * All functions here are pure math on user-supplied numbers.
 * Nothing here implies a "correct" or "recommended" dose — every input
 * (vial size, water volume, desired amount) comes from what the user
 * already has on their label or has decided on their own / with a provider.
 */

export type ConcentrationUnit = 'mg' | 'mcg' | 'IU';

const MG_TO_MCG = 1000;

export function mgToMcg(mg: number): number {
  return mg * MG_TO_MCG;
}

export function mcgToMg(mcg: number): number {
  return mcg / MG_TO_MCG;
}

/**
 * Converts between mg and mcg only — IU is not a fixed physical unit
 * (it's substance-specific), so we never silently convert to/from IU.
 * If the user needs an IU-based calculation, they must supply the
 * IU-per-mg (or per-mL) figure from their own product's labeling.
 */
export function convertMass(
  value: number,
  from: Exclude<ConcentrationUnit, 'IU'>,
  to: Exclude<ConcentrationUnit, 'IU'>
): number {
  if (from === to) return value;
  return from === 'mg' ? mgToMcg(value) : mcgToMg(value);
}

export type ReverseReconstitutionInput = {
  vialAmount: number; // total amount of active substance in the vial, per the label
  vialAmountUnit: 'mg' | 'mcg';
  desiredAmount: number; // amount the user wants per dose
  desiredAmountUnit: 'mg' | 'mcg';
  desiredDrawVolumeMl: number; // how much volume the user wants to draw per dose (e.g. wants to always draw 0.2 mL)
};

export type ReverseReconstitutionResult = {
  bacteriostaticWaterMl: number; // how much diluent to add to hit that target
  concentrationPerMl: number; // resulting concentration, in desiredAmountUnit
};

/**
 * The reverse of calculateReconstitution(): instead of "how much do I draw
 * given X water added," this answers "how much water do I need to add so
 * that my preferred draw volume equals my desired dose." Useful for users
 * who prefer a consistent, easy-to-read syringe mark (e.g. always drawing
 * exactly 20 units) rather than a fractional volume.
 *
 * Like the forward calculator, this is pure arithmetic on user-supplied
 * numbers — it does not suggest a dose or a "correct" volume.
 */
export function calculateReverseReconstitution(
  input: ReverseReconstitutionInput
): ReverseReconstitutionResult {
  const { vialAmount, vialAmountUnit, desiredAmount, desiredAmountUnit, desiredDrawVolumeMl } =
    input;

  if (vialAmount <= 0 || desiredAmount <= 0 || desiredDrawVolumeMl <= 0) {
    throw new Error('All amounts must be greater than zero.');
  }

  const vialAmountInDesiredUnit =
    vialAmountUnit === desiredAmountUnit
      ? vialAmount
      : convertMass(vialAmount, vialAmountUnit, desiredAmountUnit);

  // Concentration needed so that (desiredDrawVolumeMl * concentrationPerMl) = desiredAmount
  const concentrationPerMl = desiredAmount / desiredDrawVolumeMl;
  const bacteriostaticWaterMl = vialAmountInDesiredUnit / concentrationPerMl;

  return { bacteriostaticWaterMl, concentrationPerMl };
}

export type ReconstitutionInput = {
  vialAmount: number; // total amount of active substance in the vial, per the label
  vialAmountUnit: 'mg' | 'mcg';
  bacteriostaticWaterMl: number; // how much diluent the user is adding
  desiredAmount: number; // amount the user wants to draw for a single dose
  desiredAmountUnit: 'mg' | 'mcg';
};

export type ReconstitutionResult = {
  concentrationPerMl: number; // in desiredAmountUnit
  drawVolumeMl: number;
  drawVolumeUnits: number; // on a standard U-100 insulin syringe (100 units = 1 mL)
};

/**
 * Given a vial's total labeled amount, how much diluent was added, and
 * how much the user wants per dose, computes how many mL (and syringe
 * "units," using the standard U-100 = 1 mL convention) to draw.
 *
 * This performs no rounding to "sensible" dose sizes and applies no
 * defaults — every value must be supplied by the user from their own
 * vial label and their own decision about desired amount.
 */
export function calculateReconstitution(input: ReconstitutionInput): ReconstitutionResult {
  const { vialAmount, vialAmountUnit, bacteriostaticWaterMl, desiredAmount, desiredAmountUnit } =
    input;

  if (vialAmount <= 0 || bacteriostaticWaterMl <= 0 || desiredAmount <= 0) {
    throw new Error('All amounts must be greater than zero.');
  }

  // Normalize vial amount into the same unit as the desired amount
  const vialAmountInDesiredUnit =
    vialAmountUnit === desiredAmountUnit
      ? vialAmount
      : convertMass(vialAmount, vialAmountUnit, desiredAmountUnit);

  const concentrationPerMl = vialAmountInDesiredUnit / bacteriostaticWaterMl;
  const drawVolumeMl = desiredAmount / concentrationPerMl;
  const drawVolumeUnits = drawVolumeMl * 100; // U-100 syringe convention

  return { concentrationPerMl, drawVolumeMl, drawVolumeUnits };
}
