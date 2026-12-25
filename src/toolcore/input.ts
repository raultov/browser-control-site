import { InputError } from './result'
import type { ToolInput } from './types'

/**
 * Readers for the arguments of a tool. A schema tells the model what to send,
 * but nothing checks it on the way, so every argument is read through these.
 */

export function readEnum<const T extends string>(
  input: ToolInput,
  name: string,
  allowed: readonly T[],
  fallback?: T,
): T {
  const value = input[name] ?? fallback
  const found = allowed.find((option) => option === value)
  if (found === undefined) throw new InputError(`${name} must be one of: ${allowed.join(', ')}.`)
  return found
}

export function readBoolean(input: ToolInput, name: string, fallback: boolean): boolean {
  const value = input[name] ?? fallback
  if (typeof value !== 'boolean') throw new InputError(`${name} must be true or false.`)
  return value
}

export function readInteger(
  input: ToolInput,
  name: string,
  { min, max, fallback }: { min: number; max: number; fallback: number },
): number {
  const value = input[name] ?? fallback
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    throw new InputError(`${name} must be a whole number from ${min} to ${max}.`)
  }
  return value
}
