export interface TemplateVariable {
  name: string;
  type: 'text' | 'number' | 'select' | 'multiline';
  label: string;
  defaultValue?: string;
  options?: string[];
  required?: boolean;
}

export interface ParsedTemplate {
  content: string;
  variables: TemplateVariable[];
}

const VARIABLE_REGEX = /\{\{(\w+)(?::(\w+))?(?::([^}]*))?\}\}/g;

export function parseTemplate(content: string): ParsedTemplate {
  const variables: TemplateVariable[] = [];
  const seen = new Set<string>();

  let match: RegExpExecArray | null;
  while ((match = VARIABLE_REGEX.exec(content)) !== null) {
    const name = match[1];
    const typeHint = match[2] || 'text';
    const extra = match[3] || '';

    if (seen.has(name)) continue;
    seen.add(name);

    const variable: TemplateVariable = {
      name,
      type: parseVariableType(typeHint),
      label: formatLabel(name),
      required: true,
    };

    if (extra) {
      if (variable.type === 'select') {
        variable.options = extra.split('|');
      } else {
        variable.defaultValue = extra;
      }
    }

    variables.push(variable);
  }

  return { content, variables };
}

function parseVariableType(hint: string): TemplateVariable['type'] {
  switch (hint) {
    case 'number':
      return 'number';
    case 'select':
      return 'select';
    case 'multiline':
      return 'multiline';
    default:
      return 'text';
  }
}

function formatLabel(name: string): string {
  return name
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();
}

export function renderTemplate(
  content: string,
  values: Record<string, string>
): string {
  return content.replace(
    /\{\{(\w+)(?::(\w+))?(?::([^}]*))?\}\}/g,
    (match, name, _typeHint, defaultValue) => {
      if (values[name] !== undefined && values[name] !== '') {
        return values[name];
      }
      if (defaultValue) {
        return defaultValue;
      }
      return match;
    }
  );
}

export function extractVariableNames(content: string): string[] {
  const names: string[] = [];
  const seen = new Set<string>();
  let match: RegExpExecArray | null;

  const regex = /\{\{(\w+)(?::(\w+))?(?::([^}]*))?\}\}/g;
  while ((match = regex.exec(content)) !== null) {
    const name = match[1];
    if (!seen.has(name)) {
      seen.add(name);
      names.push(name);
    }
  }

  return names;
}
