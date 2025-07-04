// Zod表单元数据类型定义
export interface ZodFieldMeta {
  type: string;
  required: boolean;
  default?: any;
  description?: string;
  min?: number;
  max?: number;
  options?: any[];
  pattern?: string;
  step?: number;
  format?: string;
  fields?: Record<string, ZodFieldMeta>; // object
  items?: ZodFieldMeta | ZodFieldMeta[]; // array/tuple
  values?: ZodFieldMeta; // record/map/set
  alternatives?: ZodFieldMeta[]; // union/intersection
  literal?: any;
  // ...可扩展
}

/**
 * 递归解析zod字段，返回表单渲染所需的全部属性
 * 支持所有zod类型，递归嵌套
 */
export function parseZodField(def: any): ZodFieldMeta {
  let current = def;
  let out: Partial<ZodFieldMeta> = {
    required: true
  };

  // 递归剥离包裹类型，收集default/description/optional等
  while (current) {
    const typeName = current?._def?.typeName;
    // 处理default
    if (typeName === 'ZodDefault') {
      out.default = current._def.defaultValue;
      current = current._def.innerType;
      continue;
    }
    // 处理optional/nullable/catch
    if (typeName === 'ZodOptional' || typeName === 'ZodNullable' || typeName === 'ZodCatch') {
      out.required = false;
      current = current._def.innerType;
      continue;
    }
    // 处理effects（refine/transform等）
    if (typeName === 'ZodEffects' || typeName === 'ZodBranded' || typeName === 'ZodReadonly') {
      current = current._def.schema;
      continue;
    }
    // 处理describe
    if (current._def?.description) {
      out.description = current._def.description;
    }
    break;
  }

  // 到达底层类型，提取type/min/max/options等
  const typeName = current?._def?.typeName;
  if (typeName === 'ZodNumber') {
    out.type = 'number';
    if (Array.isArray(current._def?.checks)) {
      for (const check of current._def.checks) {
        if (check.kind === 'min') out.min = check.value;
        if (check.kind === 'max') out.max = check.value;
        if (check.kind === 'multipleOf') out.step = check.value;
      }
    }
  } else if (typeName === 'ZodString') {
    out.type = 'string';
    if (Array.isArray(current._def?.checks)) {
      for (const check of current._def.checks) {
        if (check.kind === 'min') out.min = check.value;
        if (check.kind === 'max') out.max = check.value;
        if (check.kind === 'regex') out.pattern = check.regex?.source;
      }
    }
    if (current._def?.checks?.some((c: any) => c.kind === 'email')) out.format = 'email';
    if (current._def?.checks?.some((c: any) => c.kind === 'url')) out.format = 'url';
    if (current._def?.checks?.some((c: any) => c.kind === 'uuid')) out.format = 'uuid';
    if (current._def?.checks?.some((c: any) => c.kind === 'datetime')) out.format = 'datetime';
  } else if (typeName === 'ZodBoolean') {
    out.type = 'boolean';
  } else if (typeName === 'ZodEnum') {
    out.type = 'enum';
    out.options = current._def?.values;
  } else if (typeName === 'ZodLiteral') {
    out.type = 'literal';
    out.literal = current._def?.value;
  } else if (typeName === 'ZodObject') {
    out.type = 'object';
    out.fields = {};
    const shape = current._def.shape();
    for (const key in shape) {
      out.fields[key] = parseZodField(shape[key]);
    }
  } else if (typeName === 'ZodArray') {
    out.type = 'array';
    out.items = parseZodField(current._def.type);
  } else if (typeName === 'ZodTuple') {
    out.type = 'tuple';
    out.items = current._def.items.map((item: any) => parseZodField(item));
  } else if (typeName === 'ZodUnion') {
    out.type = 'union';
    out.alternatives = current._def.options.map((opt: any) => parseZodField(opt));
  } else if (typeName === 'ZodIntersection') {
    out.type = 'intersection';
    out.alternatives = [parseZodField(current._def.left), parseZodField(current._def.right)];
  } else if (typeName === 'ZodRecord') {
    out.type = 'record';
    out.values = parseZodField(current._def.valueType);
  } else if (typeName === 'ZodMap') {
    out.type = 'map';
    out.items = [parseZodField(current._def.keyType), parseZodField(current._def.valueType)];
  } else if (typeName === 'ZodSet') {
    out.type = 'set';
    out.items = parseZodField(current._def.valueType);
  } else if (typeName === 'ZodDate') {
    out.type = 'date';
  } else if (typeName === 'ZodBigInt') {
    out.type = 'bigint';
  } else if (typeName === 'ZodUnknown' || typeName === 'ZodAny') {
    out.type = 'unknown';
  } else if (typeName === 'ZodNever') {
    out.type = 'never';
  } else {
    out.type = typeName || 'unknown';
  }

  // 确保返回的对象包含所有必需的属性
  return {
    type: out.type || 'unknown',
    required: out.required ?? true,
    default: out.default,
    description: out.description,
    min: out.min,
    max: out.max,
    options: out.options,
    pattern: out.pattern,
    step: out.step,
    format: out.format,
    fields: out.fields,
    items: out.items,
    values: out.values,
    alternatives: out.alternatives,
    literal: out.literal
  } as ZodFieldMeta;
}
