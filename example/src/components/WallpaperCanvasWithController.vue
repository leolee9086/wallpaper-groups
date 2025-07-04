<template>
  <div class="fn__flex">
    <!-- schema驱动参数输入区 -->
    <div class="parameter-controls">
      <template v-for="(field, key) in schemaFields" :key="key">
        <div class="param-group">
          <label>{{ (field as ZodFieldMeta).description || key }}:</label>
          <input
            v-if="(field as ZodFieldMeta).type === 'number'"
            type="number"
            v-model.number="params[key]"
            :min="(field as ZodFieldMeta).min"
            :max="(field as ZodFieldMeta).max"
            @input="validateParams"
          />
          <select
            v-else-if="(field as ZodFieldMeta).type === 'enum'"
            v-model="params[key]"
            @change="validateParams"
          >
            <option v-for="opt in (field as ZodFieldMeta).options" :key="opt" :value="opt">{{ opt }}</option>
          </select>
        </div>
      </template>
      <button @click="resetParams" class="reset-btn">重置参数</button>
      <!-- 条件显示预览画布 -->
      <div v-if="shouldShowPreview" class="preview-container">
        <div class="preview-label">重复单元预览</div>
        <WallpaperCanvas
          :calculator="calculator"
          :basis="basis"
          :width="unitSize.width"
          :height="unitSize.height"
        />
      </div>
      <!-- 无预览时的提示 -->
      <div v-else class="no-preview-hint">
        <span>当前参数不支持重复单元预览</span>
      </div>
    </div>
    <div class="fn__space"></div>
    <!-- 画布区 -->
    <WallpaperCanvas
      :calculator="calculator"
      :basis="basis"
      :width="width"
      :height="height"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { z } from 'zod';
import WallpaperCanvas from './WallpaperCanvas.vue';
import { parseZodField } from '../utils/zodUtils';
import type { ZodFieldMeta } from '../utils/zodUtils';

// 明确指定类型，避免模板中的类型推断问题
const schemaFields = ref<Record<string, ZodFieldMeta>>({});

const props = defineProps<{
  groupName: string;
  schema: any;
  defaultParams: any;
  toBasis: (params: any) => { basis1: any, basis2: any };
  calculator: any;
  width: number;
  height: number;
}>();

const params = ref({ ...props.defaultParams });
const basis = computed(() => props.toBasis(params.value));

// 判断是否显示预览画布
const shouldShowPreview = computed(() => {
  try {
    const calcResult = props.calculator({ basis1: basis.value.basis1, basis2: basis.value.basis2 });
    return !!calcResult.tilingUnitNode;
  } catch {
    return false;
  }
});

// 通用主格宽高提取逻辑
const unitSize = computed(() => {
  try {
    // calculator 可能是 createCmBasisFromUserInput 这种 basis 生成器，需要用主 calculator
    // 这里假设 props.calculator({ basis1, basis2 }) 返回 { blueprint, tilingUnitNode }
    const calcResult = props.calculator({ basis1: basis.value.basis1, basis2: basis.value.basis2 });
    const tilingUnitNode = calcResult.tilingUnitNode;
    if (!tilingUnitNode) return { width: 100, height: 100 };
    const geometry = tilingUnitNode.properties.find(
      (p: any) => p.type === 'geometry' && p.data.shape === 'polygon'
    );
    if (!geometry) return { width: 100, height: 100 };
    const pts = geometry.data.data;
    const xs = pts.map((p: any) => p.x);
    const ys = pts.map((p: any) => p.y);
    return {
      width: Math.max(...xs) - Math.min(...xs) || 100,
      height: Math.max(...ys) - Math.min(...ys) || 100
    };
  } catch {
    return { width: 100, height: 100 };
  }
});

// schema变化时只重新解析字段，不自动resetParams，避免递归
watch(() => props.schema, () => {
  parseSchemaFields();
}, { immediate: true });

function parseSchemaFields() {
  if (!props.schema) return;
  const raw = props.schema(z);
  const fields: Record<string, ZodFieldMeta> = {};
  for (const key in raw) {
    fields[key] = parseZodField(raw[key]);
  }
  schemaFields.value = fields;
}

function resetParams() {
  params.value = { ...props.defaultParams };
  validateParams();
}

function validateParams() {
  try {
    const schema = props.schema(z);
    const validated = z.object(schema).parse(params.value);
    // 只有内容真的变化时才set，避免递归
    if (JSON.stringify(params.value) !== JSON.stringify(validated)) {
      params.value = { ...validated };
    }
  } catch (e) {
    // 简单处理，实际可加错误提示
  }
}

watch(params, validateParams, { deep: true });
</script>

<style scoped>
.parameter-controls {
  margin-bottom: 16px;
  padding: 12px;
  background-color: #f8f9fa;
  border-radius: 6px;
  text-align: left;
}
.param-group {
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.param-group label {
  min-width: 80px;
  font-weight: 500;
}
.param-group input,
.param-group select {
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  width: 100px;
}
.reset-btn {
  margin-top: 8px;
  padding: 6px 12px;
  background-color: #6c757d;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.reset-btn:hover {
  background-color: #5a6268;
}
.preview-container {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.preview-label {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}
.no-preview-hint {
  margin-top: 16px;
  padding: 12px;
  background-color: #f8f9fa;
  border: 1px dashed #dee2e6;
  border-radius: 4px;
  text-align: center;
  color: #6c757d;
  font-size: 12px;
}
</style> 