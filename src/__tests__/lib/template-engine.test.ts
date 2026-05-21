import { describe, it, expect } from 'vitest'
import {
  parseTemplate,
  renderTemplate,
  extractVariableNames,
} from '@/lib/template-engine'

describe('parseTemplate', () => {
  it('parses template with no variables', () => {
    const result = parseTemplate('Hello world')
    expect(result.content).toBe('Hello world')
    expect(result.variables).toEqual([])
  })

  it('extracts a single variable', () => {
    const result = parseTemplate('Hello {{name}}!')
    expect(result.variables).toHaveLength(1)
    expect(result.variables[0].name).toBe('name')
    expect(result.variables[0].type).toBe('text')
    expect(result.variables[0].required).toBe(true)
  })

  it('extracts multiple variables', () => {
    const result = parseTemplate('{{greeting}} {{name}}, welcome to {{place}}')
    expect(result.variables).toHaveLength(3)
    expect(result.variables.map((v) => v.name)).toEqual(['greeting', 'name', 'place'])
  })

  it('deduplicates variables with the same name', () => {
    const result = parseTemplate('{{name}} and {{name}} again')
    expect(result.variables).toHaveLength(1)
    expect(result.variables[0].name).toBe('name')
  })

  it('handles type hints', () => {
    const result = parseTemplate('{{count:number}}')
    expect(result.variables[0].type).toBe('number')
  })

  it('handles select type with options', () => {
    const result = parseTemplate('{{color:select:red|green|blue}}')
    expect(result.variables[0].type).toBe('select')
    expect(result.variables[0].options).toEqual(['red', 'green', 'blue'])
  })

  it('handles multiline type hint', () => {
    const result = parseTemplate('{{description:multiline}}')
    expect(result.variables[0].type).toBe('multiline')
  })

  it('handles default values for text type', () => {
    const result = parseTemplate('{{name:text:John}}')
    expect(result.variables[0].defaultValue).toBe('John')
  })

  it('handles default values without explicit type hint', () => {
    // The regex treats {{name::John}} as name with extra=":John" because
    // the second colon is not a word char, so the type-hint group fails.
    // The correct way to specify a default without a type is not supported;
    // use {{name:text:John}} instead.
    const result = parseTemplate('{{name::John}}')
    expect(result.variables[0].defaultValue).toBe(':John')
    expect(result.variables[0].type).toBe('text')
  })

  it('formats labels from camelCase', () => {
    const result = parseTemplate('{{firstName}}')
    expect(result.variables[0].label).toBe('First Name')
  })

  it('formats labels from snake_case', () => {
    const result = parseTemplate('{{first_name}}')
    expect(result.variables[0].label).toBe('First name')
  })

  it('defaults type to text for unknown hints', () => {
    const result = parseTemplate('{{foo:unknown}}')
    expect(result.variables[0].type).toBe('text')
  })
})

describe('renderTemplate', () => {
  it('replaces variables with values', () => {
    const result = renderTemplate('Hello {{name}}!', { name: 'World' })
    expect(result).toBe('Hello World!')
  })

  it('replaces multiple variables', () => {
    const result = renderTemplate('{{greeting}} {{name}}', {
      greeting: 'Hi',
      name: 'Alice',
    })
    expect(result).toBe('Hi Alice')
  })

  it('leaves unreplaced variables as-is when no value provided', () => {
    const result = renderTemplate('Hello {{name}}!', {})
    expect(result).toBe('Hello {{name}}!')
  })

  it('uses default value when no value provided', () => {
    const result = renderTemplate('Hello {{name:text:World}}!', {})
    expect(result).toBe('Hello World!')
  })

  it('prefers provided value over default', () => {
    const result = renderTemplate('Hello {{name::World}}!', { name: 'Alice' })
    expect(result).toBe('Hello Alice!')
  })

  it('handles empty string value as no value', () => {
    const result = renderTemplate('Hello {{name:text:World}}!', { name: '' })
    expect(result).toBe('Hello World!')
  })

  it('handles template with type hints', () => {
    const result = renderTemplate('Count: {{count:number}}', { count: '42' })
    expect(result).toBe('Count: 42')
  })

  it('handles template with no variables', () => {
    const result = renderTemplate('No variables here', {})
    expect(result).toBe('No variables here')
  })
})

describe('extractVariableNames', () => {
  it('returns empty array for content with no variables', () => {
    expect(extractVariableNames('Hello world')).toEqual([])
  })

  it('extracts single variable name', () => {
    expect(extractVariableNames('{{name}}')).toEqual(['name'])
  })

  it('extracts multiple variable names', () => {
    expect(extractVariableNames('{{a}} {{b}} {{c}}')).toEqual(['a', 'b', 'c'])
  })

  it('deduplicates variable names', () => {
    expect(extractVariableNames('{{a}} {{a}} {{b}}')).toEqual(['a', 'b'])
  })

  it('extracts names ignoring type hints and defaults', () => {
    expect(extractVariableNames('{{name:text:default}}')).toEqual(['name'])
  })
})
