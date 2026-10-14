<script setup lang="ts">
import { ref } from "vue";
import AppShell from "../../src/components/AppShell.vue";
import Banner from "../../src/components/Banner.vue";
import Button from "../../src/components/Button.vue";
import CalendarCard from "../../src/components/CalendarCard.vue";
import Checkbox from "../../src/components/Checkbox.vue";
import DataTable from "../../src/components/DataTable.vue";
import DatePicker from "../../src/components/DatePicker.vue";
import DayCell from "../../src/components/DayCell.vue";
import Divider from "../../src/components/Divider.vue";
import EventCard from "../../src/components/EventCard.vue";
import Field from "../../src/components/Field.vue";
import Indicator from "../../src/components/Indicator.vue";
import LabelS from "../../src/components/LabelS.vue";
import LinkText from "../../src/components/LinkText.vue";
import LoginForm from "../../src/components/LoginForm.vue";
import MapView from "../../src/components/MapView.vue";
import Marker from "../../src/components/Marker.vue";
import MenuMain from "../../src/components/MenuMain.vue";
import Notification from "../../src/components/Notification.vue";
import OverlayPanel from "../../src/components/OverlayPanel.vue";
import Popover from "../../src/components/Popover.vue";
import Radio from "../../src/components/Radio.vue";
import ShunoPanel from "../../src/components/ShunoPanel.vue";
import Slider from "../../src/components/Slider.vue";
import StatusMark from "../../src/components/StatusMark.vue";
import SwitcherItems from "../../src/components/SwitcherItems.vue";
import ToggleItem from "../../src/components/ToggleItem.vue";
import TreePanel from "../../src/components/TreePanel.vue";

const theme = ref<"light" | "dark">("light");
const overlay = ref<null | "dialog" | "confirm" | "confirm-danger" | "form">(null);
const slider = ref(40);
const openDate = ref(true);

function setTheme(value: "light" | "dark") {
  theme.value = value;
  document.documentElement.dataset.theme = value;
}

const sections = ["Кнопки", "Поля", "Selection", "Линия", "Feedback", "Оверлеи", "Слайдер", "Дата", "Таблица", "Дерево", "Оболочка", "Домен"];
</script>

<template>
  <div class="page">
    <nav>
      <button v-for="section in sections" :key="section" type="button" @click="document.getElementById(section)?.scrollIntoView()">{{ section }}</button>
      <button type="button" @click="setTheme(theme === 'light' ? 'dark' : 'light')">{{ theme }}</button>
    </nav>

    <section id="Кнопки">
      <Button v-for="family in ['primary', 'secondary', 'text', 'danger', 'danger-ghost']" :key="family" :family="family as never">Кнопка</Button>
      <Button family="icon" icon="edit" />
      <Button family="arrow" size="s" direction="left" />
      <Button family="arrow" size="l" direction="right" />
      <Button family="windows" size="m" />
      <LinkText href="#Кнопки">Ссылка</LinkText>
    </section>

    <section id="Поля">
      <Field label="Имя" placeholder="Текст" helper="Подсказка" required />
      <Field kind="textarea" label="Текст" />
      <Field kind="select" label="Список" :options="['А', 'Б']" />
      <Field kind="screen-name" model-value="Экран" />
    </section>

    <section id="Selection">
      <Checkbox :selected="true" />
      <Radio :selected="true" :size="24" />
      <ToggleItem :on="true" />
      <SwitcherItems label="Секция" />
      <StatusMark type="danger" label="Авария" />
      <LabelS name="hand" />
    </section>

    <section id="Линия"><Divider /></section>

    <section id="Feedback">
      <Notification tone="success" message="Команда ушла" />
      <Banner tone="danger" message="Нет связи" />
      <EventCard name="Событие" date="14.10.2026" time="12:00" />
    </section>

    <section id="Оверлеи">
      <button type="button" @click="overlay = 'dialog'">Dialog</button>
      <button type="button" @click="overlay = 'confirm'">Confirm</button>
      <button type="button" @click="overlay = 'confirm-danger'">Confirm danger</button>
      <button type="button" @click="overlay = 'form'">Form</button>
      <Popover title="Меню" body="Страница живая" />
      <OverlayPanel v-if="overlay" :kind="overlay" title="Заголовок" body="Текст" @close="overlay = null">
        <Field v-if="overlay === 'form'" label="Имя" />
        <template #actions>
          <Button v-if="overlay !== 'dialog'" family="secondary" @click="overlay = null">Отмена</Button>
          <Button :family="overlay === 'confirm-danger' ? 'danger' : 'primary'">{{ overlay === "form" ? "Сохранить" : "Ок" }}</Button>
        </template>
      </OverlayPanel>
    </section>

    <section id="Слайдер"><Slider v-model="slider" :min="0" :max="100" /></section>

    <section id="Дата">
      <DatePicker model-value="" :open="openDate" @update:open="openDate = $event">
        <div class="g-month"><DayCell v-for="day in 7" :key="day" :label="String(day)" /></div>
      </DatePicker>
      <CalendarCard range="1–5">
        <div v-for="month in 5" :key="month" class="g-month"><DayCell v-for="day in 7" :key="day" :label="String(day)" /></div>
      </CalendarCard>
    </section>

    <section id="Таблица">
      <DataTable
        kind="matrix"
        :columns="[
          { id: 'a', title: '', header: 'plain', width: { mode: 'fixed', px: 40 }, cell: 'checkbox' },
          { id: 'b', title: 'Название', header: 'filter', width: { mode: 'flex', minPx: 120 }, cell: 'text' },
          { id: 'c', title: 'Связь', header: 'filter', width: { mode: 'flex', minPx: 120 }, cell: 'status' },
        ]"
        :rows="[{ id: '1', cells: [{ kind: 'checkbox', checked: true }, { kind: 'text', value: 'Шкаф' }, { kind: 'status', type: 'danger', label: 'Нет' }] }]"
      />
      <DataTable
        kind="journal"
        :columns="[
          { id: 't', title: 'Событие', header: 'filter', width: { mode: 'flex', minPx: 160 }, cell: 'text' },
          { id: 's', title: '', header: 'filter', width: { mode: 'fixed', px: 40 }, cell: 'status' },
        ]"
        :rows="[{ id: '1', tone: 'danger', cells: [{ kind: 'text', value: 'Авария' }, { kind: 'status', type: 'danger' }] }]"
      />
    </section>

    <section id="Дерево">
      <TreePanel :items="[{ label: 'Шкаф', role: 'group', open: true, depth: 0 }, { label: 'Линия', role: 'leaf', depth: 1, state: 'selected' }]" />
    </section>

    <section id="Оболочка">
      <LoginForm>
        <Field label="Логин" />
        <template #submit><Button family="primary">Вход</Button></template>
      </LoginForm>
      <AppShell :width="1440" title="Экран">
        <template #dock>
          <MenuMain
            user="Оператор"
            time="12:00"
            date="14.10.2026"
            zone="МСК"
            layout-title="Раскладка"
            layout-current="1"
            product="Упрдор"
            build="1"
            :groups="[{ title: 'Раздел', items: [{ id: 'map', label: 'Карта', icon: 'map', state: 'selected' }] }]"
          />
        </template>
        <p>Content</p>
      </AppShell>
    </section>

    <section id="Домен">
      <MapView><Marker type="danger">Шкаф</Marker></MapView>
      <ShunoPanel>
        <template #indicators><Indicator kind="fire" state="on" /><Indicator kind="connection" state="off" /></template>
        <template #statuses><StatusMark type="warning" label="Режим" /></template>
      </ShunoPanel>
    </section>
  </div>
</template>

<style>
.page { display: flex; flex-direction: column; gap: 32px; padding: 16px; }
section { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
nav { display: flex; flex-wrap: wrap; gap: 8px; }
</style>
