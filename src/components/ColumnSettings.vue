<script setup lang="ts">
import { ref } from "vue";
import Button from "./Button.vue";
import Checkbox from "./Checkbox.vue";
import Field from "./Field.vue";
import Icon from "./Icon.vue";

const props = withDefaults(
  defineProps<{
    values?: string[];
    sort?: boolean;
    filter?: boolean;
    hide?: boolean;
  }>(),
  {
    values: () => ["Первый", "Второй", "Третий"],
    sort: true,
    filter: true,
    hide: true,
  },
);

const emit = defineEmits<{
  close: [];
  hide: [];
  sort: [direction: "asc" | "desc"];
}>();

const from = ref("");
const to = ref("");
const allChecked = ref(false);
const checked = ref<boolean[]>(props.values.map((_, index) => index === 0));

function toggle(index: number) {
  checked.value[index] = !checked.value[index];
}
</script>

<template>
  <!-- role=dialog с Escape. Плагин не считает dialog интерактивной ролью. -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
  <div class="g-colset" role="dialog" aria-label="Настройки колонки" @keydown.esc="emit('close')">
    <template v-if="sort">
      <button class="g-colset__item" type="button" @click="emit('sort', 'asc')">
        <Icon name="arrow-up" />
        <span class="g-text-body-s">Сортировать по возрастанию</span>
      </button>
      <button class="g-colset__item" type="button" @click="emit('sort', 'desc')">
        <Icon name="arrow-down" />
        <span class="g-text-body-s">Сортировать по убыванию</span>
      </button>
    </template>
    <span v-if="sort && filter" class="g-colset__rule" aria-hidden="true" />
    <div v-if="filter" class="g-colset__filter">
      <div class="g-colset__filter-head">
        <Icon name="filter" />
        <span class="g-text-body-s">Фильтр</span>
      </div>
      <Field v-model="from" kind="text-leftlabel" size="s" label="от" placeholder="00.00.0000" />
      <Field v-model="to" kind="text-leftlabel" size="s" label="до" placeholder="00.00.0000" />
      <div class="g-colset__values">
        <label class="g-colset__value">
          <Checkbox :selected="allChecked" @update:selected="allChecked = $event" />
          <span class="g-text-body-m">Всё</span>
        </label>
        <div class="g-colset__list">
          <label v-for="(value, index) in values" :key="`${value}-${index}`" class="g-colset__value">
            <Checkbox :selected="checked[index]" @update:selected="toggle(index)" />
            <span class="g-text-body-m">{{ value }}</span>
          </label>
        </div>
      </div>
      <div class="g-colset__actions">
        <Button family="secondary" size="s" @click="emit('close')">Отменить</Button>
        <Button family="primary" size="s" @click="emit('close')">Применить</Button>
      </div>
    </div>
    <span v-if="hide && (sort || filter)" class="g-colset__rule" aria-hidden="true" />
    <button v-if="hide" class="g-colset__item" type="button" @click="emit('hide')">
      <Icon name="view-off" />
      <span class="g-text-body-s">Скрыть</span>
    </button>
  </div>
</template>
