<script setup lang="ts">
import type { DiagramKey } from '../data/portfolio';

defineProps<{
  diagramKey: DiagramKey;
}>();

const rbacCols = ['SEARCH', 'DOWNLOAD', 'UPLOAD', 'REVIEW', 'USERS', 'RBAC'] as const;
const rbacRows = [
  { label: 'ROLE 01', level: 1 },
  { label: 'ROLE 02', level: 2 },
  { label: 'ROLE 03', level: 3 },
  { label: 'ROLE 04', level: 4 },
  { label: 'ROLE 05', level: 5 },
  { label: 'ROLE 06', level: 6 },
] as const;

const trackerInputs = [
  { label: 'TASK 01', state: 'TODO', y: 34, pillFill: 'var(--color-bg-steel)', pillText: 'var(--color-text-secondary)' },
  { label: 'TASK 02', state: 'ACTIVE', y: 72, pillFill: 'var(--color-accent-subtle)', pillText: 'var(--color-accent-subtle-text)' },
  { label: 'TASK 03', state: 'DONE', y: 110, pillFill: 'var(--color-bg-chalk)', pillText: 'var(--color-text-inverse)' },
] as const;

const speedTicks = [0, 1, 2, 3, 4, 5, 6, 7] as const;
</script>

<template>
  <svg
    class="artifact-svg"
    viewBox="0 0 360 164"
    aria-hidden="true"
  >
    <!-- 1. WRK_01: 6-Role Access Matrix -->
    <g v-if="diagramKey === 'elibrary-rbac'">
      <rect class="av-frame" x="8" y="8" width="344" height="148" rx="6" />
      <text class="av-mono av-muted" x="20" y="23" font-size="8">ROLE</text>
      <text
        v-for="(col, colIdx) in rbacCols"
        :key="col"
        class="av-mono av-muted"
        :x="96 + colIdx * 46"
        y="23"
        font-size="7.5"
        text-anchor="middle"
      >
        {{ col }}
      </text>
      <line class="av-divider" x1="12" y1="30" x2="348" y2="30" />

      <g v-for="(row, rowIdx) in rbacRows" :key="row.label">
        <rect
          :class="row.level === 6 ? 'av-accent-row' : 'av-row'"
          x="14"
          :y="34 + rowIdx * 20"
          width="332"
          height="17"
          rx="3"
        />
        <text
          :class="row.level === 6 ? 'av-mono av-accent-soft' : 'av-mono av-primary'"
          x="22"
          :y="45.5 + rowIdx * 20"
          font-size="8"
          font-weight="700"
        >
          {{ row.label }}
        </text>
        <g v-for="(col, colIdx) in rbacCols" :key="`${row.label}-${col}`">
          <rect
            v-if="colIdx < row.level"
            :class="row.level === 6 ? 'av-dot-red' : 'av-dot-chalk'"
            :x="86 + colIdx * 46"
            :y="38 + rowIdx * 20"
            width="20"
            height="9"
            rx="2"
          />
          <line
            v-else
            class="av-muted-line"
            :x1="91 + colIdx * 46"
            :y1="42.5 + rowIdx * 20"
            :x2="101 + colIdx * 46"
            :y2="42.5 + rowIdx * 20"
          />
        </g>
      </g>
    </g>

    <!-- 2. WRK_01: Editorial Pipeline -->
    <g v-else-if="diagramKey === 'elibrary-flow'">
      <rect class="av-frame" x="8" y="8" width="344" height="148" rx="6" />
      <text class="av-mono av-muted" x="18" y="24" font-size="8">
        VUE.JS + LARAVEL REST // DOCUMENT LIFECYCLE
      </text>

      <rect class="av-node" x="16" y="38" width="70" height="50" rx="4" />
      <text class="av-mono av-accent-label" x="24" y="53" font-size="7.5" font-weight="700">01</text>
      <text class="av-mono av-primary" x="24" y="67" font-size="8.5" font-weight="700">UPLOAD</text>
      <text class="av-mono av-muted" x="24" y="79" font-size="7">MANUSCRIPT</text>

      <line class="av-wire" x1="86" y1="63" x2="96" y2="63" />
      <polygon class="av-arrow-head" points="94,59 99,63 94,67" />

      <rect class="av-node-strong" x="99" y="38" width="74" height="50" rx="4" />
      <text class="av-mono av-accent-label" x="107" y="53" font-size="7.5" font-weight="700">02</text>
      <text class="av-mono av-primary" x="107" y="67" font-size="8.5" font-weight="700">REVIEW</text>
      <text class="av-mono av-muted" x="107" y="79" font-size="7">QUEUE STATE</text>

      <line class="av-wire" x1="173" y1="63" x2="183" y2="63" />
      <polygon class="av-arrow-head" points="181,59 186,63 181,67" />

      <rect class="av-node-red" x="186" y="38" width="74" height="50" rx="4" />
      <text class="av-mono av-accent-soft" x="194" y="53" font-size="7.5" font-weight="700">03</text>
      <text class="av-mono av-primary" x="194" y="67" font-size="8.5" font-weight="700">APPROVAL</text>
      <text class="av-mono av-accent-soft" x="194" y="79" font-size="7">MODERATED</text>

      <line class="av-wire-red" x1="260" y1="63" x2="270" y2="63" />
      <polygon class="av-arrow-head-red" points="268,59 273,63 268,67" />

      <rect class="av-node-steel" x="273" y="38" width="71" height="50" rx="4" />
      <text class="av-mono av-primary" x="281" y="53" font-size="7.5" font-weight="700">04</text>
      <text class="av-mono av-primary" x="281" y="67" font-size="8" font-weight="700">INDEXED</text>
      <text class="av-mono av-secondary" x="281" y="79" font-size="7">SEARCH &amp; DL</text>

      <path class="av-wire-dashed" d="M 136 88 V 108 H 51 V 91" fill="none" />
      <polygon class="av-arrow-head-muted" points="48,93 51,88 54,93" />
      <rect class="av-pill-dark" x="64" y="100" width="96" height="15" rx="3" />
      <text class="av-mono av-muted" x="112" y="110.5" font-size="7" text-anchor="middle">
        RETURN REVISION
      </text>

      <rect class="av-bar" x="16" y="124" width="328" height="22" rx="4" />
      <circle class="av-dot-red" cx="27" cy="135" r="3" />
      <text class="av-mono av-secondary" x="37" y="138" font-size="8">
        ROLE PERMISSIONS ENFORCED AT API + ROUTE BOUNDARIES
      </text>
    </g>

    <!-- 3. WRK_02: 3-Column Academic Workflow -->
    <g v-else-if="diagramKey === 'tracker-board'">
      <rect class="av-frame" x="8" y="8" width="344" height="148" rx="6" />

      <rect class="av-node" x="16" y="16" width="100" height="132" rx="4" />
      <text class="av-mono av-primary" x="24" y="30" font-size="8" font-weight="700">ASSIGNED TASKS</text>
      <line class="av-divider" x1="22" y1="36" x2="110" y2="36" />
      <rect class="av-frame-inner" x="22" y="42" width="88" height="28" rx="3" />
      <rect class="av-bar-chalk" x="28" y="49" width="50" height="4" rx="1" />
      <text class="av-mono av-muted" x="28" y="63" font-size="7">TASK // DUE</text>
      <rect class="av-frame-inner" x="22" y="76" width="88" height="28" rx="3" />
      <rect class="av-bar-muted" x="28" y="83" width="56" height="4" rx="1" />
      <text class="av-mono av-muted" x="28" y="97" font-size="7">TASK // ACTIVE</text>
      <rect class="av-frame-inner" x="22" y="110" width="88" height="28" rx="3" />
      <rect class="av-bar-muted" x="28" y="117" width="44" height="4" rx="1" />
      <text class="av-mono av-muted" x="28" y="131" font-size="7">TASK // QUEUE</text>

      <line class="av-wire" x1="116" y1="80" x2="126" y2="80" />
      <polygon class="av-arrow-head" points="124,76 129,80 124,84" />

      <rect class="av-node-strong" x="129" y="16" width="102" height="132" rx="4" />
      <text class="av-mono av-accent-label" x="137" y="30" font-size="8" font-weight="700">MILESTONES</text>
      <line class="av-divider" x1="135" y1="36" x2="225" y2="36" />
      <rect class="av-frame-inner" x="135" y="42" width="90" height="44" rx="3" />
      <rect class="av-dot-red" x="135" y="42" width="3" height="44" rx="1" />
      <text class="av-mono av-primary" x="144" y="57" font-size="8" font-weight="700">MILESTONE A</text>
      <rect class="av-track" x="144" y="66" width="72" height="6" rx="2" />
      <rect class="av-dot-red" x="144" y="66" width="52" height="6" rx="2" />

      <rect class="av-frame-inner" x="135" y="94" width="90" height="44" rx="3" />
      <rect class="av-dot-chalk" x="135" y="94" width="3" height="44" rx="1" />
      <text class="av-mono av-primary" x="144" y="109" font-size="8" font-weight="700">MILESTONE B</text>
      <rect class="av-track" x="144" y="118" width="72" height="6" rx="2" />
      <rect class="av-dot-chalk" x="144" y="118" width="38" height="6" rx="2" />

      <line class="av-wire-red" x1="231" y1="80" x2="241" y2="80" />
      <polygon class="av-arrow-head-red" points="239,76 244,80 239,84" />

      <rect class="av-node-steel" x="244" y="16" width="100" height="132" rx="4" />
      <text class="av-mono av-primary" x="252" y="30" font-size="8" font-weight="700">TEAM PROGRESS</text>
      <line class="av-divider" x1="250" y1="36" x2="338" y2="36" />
      <rect class="av-frame-inner" x="250" y="42" width="88" height="52" rx="3" />
      <text class="av-mono av-muted" x="257" y="56" font-size="7.5">DELIVERABLE SYNC</text>
      <rect class="av-dot-chalk" x="257" y="64" width="72" height="5" rx="2" />
      <rect class="av-dot-red" x="257" y="74" width="58" height="5" rx="2" />
      <rect class="av-bar-muted" x="257" y="84" width="44" height="5" rx="2" />

      <rect class="av-node-red" x="250" y="102" width="88" height="36" rx="3" />
      <text class="av-mono av-accent-soft" x="258" y="117" font-size="7.5" font-weight="700">DAILY CHECK-IN</text>
      <text class="av-mono av-primary" x="258" y="130" font-size="7.5">TEAM ALIGNED</text>
    </g>

    <!-- 4. WRK_02: Milestone Coordination Rollup -->
    <g v-else-if="diagramKey === 'tracker-milestones'">
      <rect class="av-frame" x="8" y="8" width="344" height="148" rx="6" />
      <text class="av-mono av-muted" x="18" y="23" font-size="8">
        TASK STATE TRANSITION → DELIVERABLE ROLLUP
      </text>

      <g v-for="item in trackerInputs" :key="item.label">
        <rect class="av-node" x="16" :y="item.y" width="108" height="28" rx="4" />
        <text class="av-mono av-primary" x="24" :y="item.y + 17" font-size="8" font-weight="700">
          {{ item.label }}
        </text>
        <rect x="76" :y="item.y + 6" width="42" height="16" rx="3" :fill="item.pillFill" />
        <text
          class="av-mono"
          x="97"
          :y="item.y + 16.5"
          font-size="7"
          font-weight="700"
          text-anchor="middle"
          :fill="item.pillText"
        >
          {{ item.state }}
        </text>
      </g>

      <path class="av-wire-muted" d="M 124 48 H 140 V 86 H 154" fill="none" />
      <path class="av-wire-red" d="M 124 86 H 154" fill="none" />
      <path class="av-wire" d="M 124 124 H 140 V 86" fill="none" />
      <polygon class="av-arrow-head-red" points="151,82 157,86 151,90" />

      <rect class="av-node-red" x="157" y="48" width="88" height="76" rx="5" />
      <text class="av-mono av-accent-soft" x="201" y="70" font-size="8" font-weight="700" text-anchor="middle">
        DELIVERABLE
      </text>
      <text class="av-mono av-primary" x="201" y="84" font-size="9" font-weight="700" text-anchor="middle">
        ROLLUP
      </text>
      <rect class="av-track" x="169" y="96" width="64" height="8" rx="2" />
      <rect class="av-dot-red" x="169" y="96" width="44" height="8" rx="2" />
      <text class="av-mono av-muted" x="201" y="116" font-size="7" text-anchor="middle">PROGRESS SYNC</text>

      <path class="av-wire" d="M 245 86 H 258 V 58 H 268" fill="none" />
      <path class="av-wire" d="M 258 86 V 114 H 268" fill="none" />
      <polygon class="av-arrow-head" points="265,54 271,58 265,62" />
      <polygon class="av-arrow-head" points="265,110 271,114 265,118" />

      <rect class="av-node-strong" x="271" y="38" width="73" height="40" rx="4" />
      <text class="av-mono av-primary" x="307.5" y="55" font-size="8" font-weight="700" text-anchor="middle">
        DEADLINE
      </text>
      <text class="av-mono av-muted" x="307.5" y="68" font-size="7" text-anchor="middle">VISIBILITY</text>

      <rect class="av-node-steel" x="271" y="94" width="73" height="40" rx="4" />
      <text class="av-mono av-primary" x="307.5" y="111" font-size="8" font-weight="700" text-anchor="middle">
        TEAM
      </text>
      <text class="av-mono av-secondary" x="307.5" y="124" font-size="7" text-anchor="middle">CHECK-IN</text>
    </g>

    <!-- 5. WRK_03: UE5 Telemetry HUD & Chase Camera Layout -->
    <g v-else-if="diagramKey === 'ue5-hud'">
      <rect class="av-canvas" x="8" y="8" width="344" height="148" rx="6" />
      <line class="av-horizon" x1="16" y1="74" x2="344" y2="74" />
      <path class="av-track-line" d="M 118 148 L 160 74 M 242 148 L 200 74" fill="none" />

      <!-- Top-left: Lap Telemetry -->
      <rect class="av-node" x="18" y="18" width="116" height="36" rx="4" />
      <text class="av-mono av-muted" x="26" y="32" font-size="7.5" font-weight="700">LAP TELEMETRY</text>
      <rect class="av-dot-red" x="26" y="40" width="32" height="6" rx="1" />
      <rect class="av-dot-chalk" x="62" y="40" width="28" height="6" rx="1" />
      <rect class="av-track" x="94" y="40" width="30" height="6" rx="1" />

      <!-- Top-right: Rival Gap -->
      <rect class="av-node" x="226" y="18" width="116" height="36" rx="4" />
      <text class="av-mono av-muted" x="234" y="32" font-size="7.5" font-weight="700">RIVAL GAP</text>
      <line class="av-wire-muted" x1="234" y1="44" x2="332" y2="44" />
      <circle class="av-dot-chalk" cx="268" cy="44" r="3.5" />
      <circle class="av-dot-red" cx="304" cy="44" r="3.5" />

      <!-- Center: Chase Cam Rig -->
      <rect class="av-cam-frame" x="136" y="58" width="88" height="44" rx="4" />
      <text class="av-mono av-primary" x="180" y="75" font-size="8" font-weight="700" text-anchor="middle">
        CHASE CAM
      </text>
      <text class="av-mono av-accent-label" x="180" y="89" font-size="7" text-anchor="middle">
        SPRING-ARM RIG
      </text>

      <!-- Bottom-left: Power-Up Indicator -->
      <rect class="av-node" x="18" y="110" width="112" height="36" rx="4" />
      <text class="av-mono av-muted" x="26" y="124" font-size="7.5" font-weight="700">POWER-UP SLOT</text>
      <text class="av-mono av-accent-label" x="26" y="137" font-size="7.5">BOOST READY</text>

      <!-- Bottom-right: Structural Speed / RPM Zone (no invented numbers) -->
      <rect class="av-node-red" x="212" y="110" width="130" height="36" rx="4" />
      <text class="av-mono av-primary" x="220" y="124" font-size="7.5" font-weight="700">
        VEHICLE SPEED / RPM
      </text>
      <rect
        v-for="tick in speedTicks"
        :key="tick"
        :class="tick < 5 ? 'av-dot-red' : 'av-track'"
        :x="220 + tick * 14"
        y="131"
        width="10"
        height="8"
        rx="1"
      />
    </g>

    <!-- 6. WRK_03: UE5 Blueprint Node Graph -->
    <g v-else-if="diagramKey === 'ue5-blueprint'">
      <rect class="av-frame" x="8" y="8" width="344" height="148" rx="6" />
      <line class="av-horizon" x1="120" y1="8" x2="120" y2="156" />
      <line class="av-horizon" x1="240" y1="8" x2="240" y2="156" />
      <line class="av-horizon" x1="8" y1="82" x2="352" y2="82" />

      <!-- Node 1: Input & Physics -->
      <rect class="av-node" x="16" y="18" width="146" height="52" rx="4" />
      <rect class="av-bp-crimson" x="17" y="19" width="144" height="16" rx="3" />
      <rect class="av-bp-crimson" x="17" y="29" width="144" height="6" />
      <line class="av-bp-accent-line" x1="17" y1="35" x2="161" y2="35" />
      <text class="av-mono av-accent-soft" x="24" y="30" font-size="7.5" font-weight="700">
        INPUT &amp; PHYSICS
      </text>
      <polygon class="av-dot-chalk" points="148,43 155,47 148,51" />
      <text class="av-mono av-secondary" x="24" y="49" font-size="7.5">Vehicle Handling</text>
      <text class="av-mono av-muted" x="24" y="61" font-size="7">Physics Tuning</text>

      <!-- Node 2: Suspension & Cam -->
      <rect class="av-node-strong" x="196" y="18" width="148" height="52" rx="4" />
      <rect class="av-bp-steel" x="197" y="19" width="146" height="16" rx="3" />
      <rect class="av-bp-steel" x="197" y="29" width="146" height="6" />
      <text class="av-mono av-primary" x="204" y="30" font-size="7.5" font-weight="700">
        SUSPENSION &amp; CAM
      </text>
      <polygon class="av-dot-chalk" points="202,43 209,47 202,51" />
      <text class="av-mono av-secondary" x="214" y="49" font-size="7.5">Spring-Arm Rig</text>
      <text class="av-mono av-muted" x="214" y="61" font-size="7">Chase Framing</text>

      <!-- Node 3: AI Spline Path -->
      <rect class="av-node-strong" x="16" y="94" width="146" height="52" rx="4" />
      <rect class="av-bp-steel" x="17" y="95" width="144" height="16" rx="3" />
      <rect class="av-bp-steel" x="17" y="105" width="144" height="6" />
      <text class="av-mono av-primary" x="24" y="106" font-size="7.5" font-weight="700">
        AI SPLINE PATH
      </text>
      <text class="av-mono av-secondary" x="24" y="125" font-size="7.5">Rival Spline</text>
      <text class="av-mono av-muted" x="24" y="137" font-size="7">Obstacle Avoidance</text>

      <!-- Node 4: Power-Up Trigger -->
      <rect class="av-node-red" x="196" y="94" width="148" height="52" rx="4" />
      <rect class="av-bp-red-subtle" x="197" y="95" width="146" height="16" rx="3" />
      <rect class="av-bp-red-subtle" x="197" y="105" width="146" height="6" />
      <text class="av-mono av-accent-soft" x="204" y="106" font-size="7.5" font-weight="700">
        POWER-UP TRIGGER
      </text>
      <polygon class="av-dot-red" points="202,119 209,123 202,127" />
      <text class="av-mono av-secondary" x="214" y="125" font-size="7.5">Boost Modifier</text>
      <text class="av-mono av-muted" x="214" y="137" font-size="7">Race Pacing</text>

      <!-- Exec Wires -->
      <path class="av-wire" d="M 162 47 H 196" fill="none" />
      <path class="av-wire-muted" d="M 270 70 V 82 H 89 V 94" fill="none" />
      <path class="av-wire-red" d="M 162 123 H 196" fill="none" />
    </g>

    <!-- 7. WRK_04: NB vs Linear SVM Evaluation -->
    <g v-else-if="diagramKey === 'ml-benchmark'">
      <rect class="av-frame" x="8" y="8" width="344" height="148" rx="6" />
      <text class="av-mono av-primary" x="20" y="24" font-size="8" font-weight="700">
        5,572 KAGGLE MESSAGES
      </text>
      <text class="av-mono av-accent-label" x="340" y="24" font-size="7.5" font-weight="700" text-anchor="end">
        TEST SPLIT EVAL
      </text>
      <line class="av-divider" x1="18" y1="33" x2="342" y2="33" />

      <!-- Winner: Linear SVM -->
      <text class="av-mono av-primary" x="20" y="54" font-size="9" font-weight="700">LINEAR SVM</text>
      <rect class="av-node-red" x="220" y="41" width="120" height="18" rx="3" />
      <text class="av-mono av-accent-soft" x="280" y="53" font-size="8" font-weight="700" text-anchor="middle">
        98.31% · HIGHEST
      </text>
      <rect class="av-track" x="20" y="64" width="320" height="18" rx="3" />
      <rect class="av-dot-red" x="22" y="66" width="311" height="14" rx="2" />

      <!-- Baseline: Multinomial NB (no fabricated %) -->
      <text class="av-mono av-secondary" x="20" y="105" font-size="8.5" font-weight="700">
        MULTINOMIAL NB
      </text>
      <text class="av-mono av-muted" x="340" y="105" font-size="7.5" text-anchor="end">
        BASELINE CLASSIFIER
      </text>
      <rect class="av-track" x="20" y="114" width="320" height="18" rx="3" />
      <rect class="av-baseline-bar" x="22" y="116" width="212" height="14" rx="2" />
      <text class="av-mono av-secondary" x="30" y="126" font-size="7.5">
        BENCHMARKED BASELINE
      </text>

      <text class="av-mono av-muted" x="20" y="147" font-size="7.5">
        SPARSE TEXT VECTORIZATION · CONSISTENT TRAIN / TEST SPLIT
      </text>
    </g>

    <!-- 8. WRK_04: Supervised NLP Pipeline -->
    <g v-else-if="diagramKey === 'ml-pipeline'">
      <rect class="av-frame" x="8" y="8" width="344" height="148" rx="6" />
      <text class="av-mono av-muted" x="18" y="23" font-size="8">
        SUPERVISED NLP CLASSIFICATION FLOW
      </text>

      <rect class="av-node" x="16" y="46" width="70" height="62" rx="4" />
      <text class="av-mono av-accent-label" x="51" y="64" font-size="7.5" font-weight="700" text-anchor="middle">
        CORPUS
      </text>
      <text class="av-mono av-primary" x="51" y="79" font-size="9" font-weight="700" text-anchor="middle">
        5,572
      </text>
      <text class="av-mono av-muted" x="51" y="93" font-size="7" text-anchor="middle">MESSAGES</text>

      <line class="av-wire" x1="86" y1="77" x2="96" y2="77" />
      <polygon class="av-arrow-head" points="94,73 99,77 94,81" />

      <rect class="av-node-strong" x="99" y="46" width="76" height="62" rx="4" />
      <text class="av-mono av-primary" x="137" y="66" font-size="8" font-weight="700" text-anchor="middle">
        VECTORIZE
      </text>
      <text class="av-mono av-muted" x="137" y="80" font-size="7" text-anchor="middle">SPARSE TEXT</text>
      <text class="av-mono av-muted" x="137" y="92" font-size="7" text-anchor="middle">FEATURES</text>

      <path class="av-wire-muted" d="M 175 77 H 184 V 48 H 193" fill="none" />
      <path class="av-wire-red" d="M 184 77 V 106 H 193" fill="none" />
      <polygon class="av-arrow-head-muted" points="190,44 196,48 190,52" />
      <polygon class="av-arrow-head-red" points="190,102 196,106 190,110" />

      <rect class="av-node" x="196" y="29" width="84" height="38" rx="4" />
      <text class="av-mono av-secondary" x="238" y="45" font-size="7.5" font-weight="700" text-anchor="middle">
        MULTINOMIAL
      </text>
      <text class="av-mono av-muted" x="238" y="58" font-size="7.5" text-anchor="middle">
        NAIVE BAYES
      </text>

      <rect class="av-node-red" x="196" y="87" width="84" height="38" rx="4" />
      <text class="av-mono av-primary" x="238" y="103" font-size="8" font-weight="700" text-anchor="middle">
        LINEAR SVM
      </text>
      <text class="av-mono av-accent-soft" x="238" y="116" font-size="7.5" font-weight="700" text-anchor="middle">
        98.31% TOP
      </text>

      <path class="av-wire-muted" d="M 280 48 H 288 V 77 H 295" fill="none" />
      <path class="av-wire-red" d="M 280 106 H 288 V 77" fill="none" />
      <polygon class="av-arrow-head-red" points="292,73 298,77 292,81" />

      <rect class="av-node-steel" x="298" y="46" width="46" height="62" rx="4" />
      <text class="av-mono av-primary" x="321" y="72" font-size="8" font-weight="700" text-anchor="middle">
        EVAL
      </text>
      <text class="av-mono av-secondary" x="321" y="86" font-size="7" text-anchor="middle">TEST</text>
      <text class="av-mono av-secondary" x="321" y="98" font-size="7" text-anchor="middle">SPLIT</text>

      <text class="av-mono av-muted" x="18" y="146" font-size="7.5">
        CONSISTENT PREPROCESSING ACROSS BOTH CLASSIFIERS
      </text>
    </g>

    <!-- 9. WRK_05: GitHub Actions -> GHCR -->
    <g v-else-if="diagramKey === 'cicd-ghcr'">
      <rect class="av-frame" x="8" y="8" width="344" height="148" rx="6" />
      <text class="av-mono av-muted" x="18" y="24" font-size="8">AUTOMATED CONTAINER PIPELINE</text>
      <text class="av-mono av-accent-label" x="342" y="24" font-size="8" font-weight="700" text-anchor="end">
        GHCR.IO
      </text>

      <rect class="av-node" x="16" y="38" width="70" height="58" rx="4" />
      <text class="av-mono av-accent-label" x="24" y="53" font-size="7.5" font-weight="700">01</text>
      <text class="av-mono av-primary" x="24" y="68" font-size="8" font-weight="700">REPO</text>
      <text class="av-mono av-muted" x="24" y="81" font-size="7.5">COMMIT</text>

      <line class="av-wire" x1="86" y1="67" x2="96" y2="67" />
      <polygon class="av-arrow-head" points="94,63 99,67 94,71" />

      <rect class="av-node-strong" x="99" y="38" width="74" height="58" rx="4" />
      <text class="av-mono av-accent-label" x="107" y="53" font-size="7.5" font-weight="700">02</text>
      <text class="av-mono av-primary" x="107" y="68" font-size="8" font-weight="700">GITHUB</text>
      <text class="av-mono av-muted" x="107" y="81" font-size="7.5">ACTIONS</text>

      <line class="av-wire" x1="173" y1="67" x2="183" y2="67" />
      <polygon class="av-arrow-head" points="181,63 186,67 181,71" />

      <rect class="av-node-red" x="186" y="38" width="74" height="58" rx="4" />
      <text class="av-mono av-accent-soft" x="194" y="53" font-size="7.5" font-weight="700">03</text>
      <text class="av-mono av-primary" x="194" y="68" font-size="8" font-weight="700">BUILD</text>
      <text class="av-mono av-accent-soft" x="194" y="81" font-size="7.5">&amp; TAG</text>

      <line class="av-wire-red" x1="260" y1="67" x2="270" y2="67" />
      <polygon class="av-arrow-head-red" points="268,63 273,67 268,71" />

      <rect class="av-node-steel" x="273" y="38" width="71" height="58" rx="4" />
      <text class="av-mono av-primary" x="281" y="53" font-size="7.5" font-weight="700">04</text>
      <text class="av-mono av-primary" x="281" y="68" font-size="8" font-weight="700">GHCR</text>
      <text class="av-mono av-secondary" x="281" y="81" font-size="7.5">PACKAGE</text>

      <rect class="av-bar" x="16" y="114" width="328" height="28" rx="4" />
      <circle class="av-dot-red" cx="28" cy="128" r="3.5" />
      <text class="av-mono av-secondary" x="39" y="131" font-size="8">
        NON-ROOT RUNTIME · HEALTHCHECK VERIFIED BEFORE PUBLISH
      </text>
    </g>

    <!-- 10. WRK_05: Multi-Stage Container Layer Stack -->
    <g v-else-if="diagramKey === 'docker-stages'">
      <rect class="av-frame" x="8" y="8" width="344" height="148" rx="6" />

      <!-- Stage 1 -->
      <rect class="av-node" x="16" y="18" width="144" height="128" rx="5" />
      <text class="av-mono av-muted" x="25" y="34" font-size="7.5" font-weight="700">
        STAGE 1 // BUILDER
      </text>
      <rect class="av-frame-inner" x="24" y="44" width="128" height="22" rx="3" />
      <text class="av-mono av-secondary" x="32" y="58" font-size="7.5">COMPOSER DEPS</text>
      <rect class="av-frame-inner" x="24" y="71" width="128" height="22" rx="3" />
      <text class="av-mono av-secondary" x="32" y="85" font-size="7.5">ASSET COMPILE</text>
      <rect class="av-frame-inner" x="24" y="98" width="128" height="22" rx="3" />
      <text class="av-mono av-muted" x="32" y="112" font-size="7.5">BUILD TOOLCHAIN</text>
      <text class="av-mono av-muted" x="25" y="137" font-size="7">DISCARDED LAYER</text>

      <!-- Copy artifact handoff -->
      <text class="av-mono av-accent-label" x="177" y="72" font-size="7.5" font-weight="700" text-anchor="middle">
        COPY
      </text>
      <line class="av-wire-red" x1="160" y1="82" x2="191" y2="82" />
      <polygon class="av-arrow-head-red" points="188,78 194,82 188,86" />

      <!-- Stage 2 -->
      <rect class="av-node-strong" x="194" y="18" width="150" height="128" rx="5" />
      <text class="av-mono av-primary" x="203" y="34" font-size="7.5" font-weight="700">
        STAGE 2 // RUNTIME
      </text>
      <rect class="av-node" x="202" y="44" width="134" height="24" rx="3" />
      <text class="av-mono av-primary" x="210" y="59" font-size="7.5">PHP / LARAVEL LEAN</text>

      <rect class="av-node-steel" x="202" y="74" width="134" height="24" rx="3" />
      <rect class="av-dot-red" x="202" y="74" width="3" height="24" rx="1" />
      <text class="av-mono av-primary" x="212" y="89" font-size="7.5" font-weight="700">
        USER: NON-ROOT
      </text>

      <rect class="av-dot-chalk" x="202" y="106" width="134" height="28" rx="4" />
      <circle class="av-dot-red" cx="215" cy="120" r="3.5" />
      <text class="av-mono av-inverse" x="225" y="123" font-size="8" font-weight="700">
        HEALTHCHECK OK
      </text>
    </g>
  </svg>
</template>

<style scoped>
.artifact-svg {
  width: 100%;
  height: auto;
  display: block;
}

.av-mono {
  font-family: var(--font-mono);
  font-variant-numeric: slashed-zero tabular-nums;
}

.av-canvas {
  fill: var(--color-bg-canvas);
  stroke: var(--color-border-default);
  stroke-width: 1;
}

.av-frame {
  fill: var(--color-bg-surface);
  stroke: var(--color-border-subtle);
  stroke-width: 1;
}

.av-frame-inner {
  fill: var(--color-bg-surface);
  stroke: var(--color-border-subtle);
  stroke-width: 1;
}

.av-row {
  fill: var(--color-bg-raised);
}

.av-accent-row {
  fill: var(--color-accent-subtle);
  stroke: var(--color-accent-subtle-border);
  stroke-width: 1;
}

.av-node {
  fill: var(--color-bg-raised);
  stroke: var(--color-border-default);
  stroke-width: 1;
}

.av-node-strong {
  fill: var(--color-bg-raised);
  stroke: var(--color-border-strong);
  stroke-width: 1;
}

.av-node-steel {
  fill: var(--color-bg-steel);
  stroke: var(--color-border-strong);
  stroke-width: 1;
}

.av-node-red {
  fill: var(--color-accent-subtle);
  stroke: var(--color-accent-display);
  stroke-width: 1;
}

.av-bar {
  fill: var(--color-bg-raised);
  stroke: var(--color-border-subtle);
  stroke-width: 1;
}

.av-track {
  fill: var(--color-bg-steel);
}

.av-baseline-bar {
  fill: var(--color-bg-steel);
  stroke: var(--color-border-strong);
  stroke-width: 1;
  stroke-dasharray: 4 3;
}

.av-cam-frame {
  fill: var(--color-bg-surface);
  stroke: var(--color-border-strong);
  stroke-width: 1;
  stroke-dasharray: 4 3;
}

.av-bp-crimson {
  fill: var(--color-accent-subtle);
}

.av-bp-accent-line {
  stroke: var(--color-accent-display);
  stroke-width: 1;
}

.av-bp-steel {
  fill: var(--color-bg-steel);
}

.av-bp-red-subtle {
  fill: var(--color-accent-subtle);
}

.av-pill-dark {
  fill: var(--color-bg-surface);
  stroke: var(--color-border-subtle);
  stroke-width: 1;
}

.av-divider {
  stroke: var(--color-border-subtle);
  stroke-width: 1;
}

.av-horizon {
  stroke: var(--color-bg-raised);
  stroke-width: 1;
}

.av-track-line {
  stroke: var(--color-bg-steel);
  stroke-width: 1.5;
}

.av-muted-line {
  stroke: var(--color-border-default);
  stroke-width: 1.5;
}

.av-wire {
  stroke: var(--color-bg-chalk);
  stroke-width: 1.5;
}

.av-wire-muted {
  stroke: var(--color-border-strong);
  stroke-width: 1.5;
}

.av-wire-dashed {
  stroke: var(--color-border-strong);
  stroke-width: 1.25;
  stroke-dasharray: 4 3;
}

.av-wire-red {
  stroke: var(--color-accent-display);
  stroke-width: 1.5;
}

.av-arrow-head {
  fill: var(--color-bg-chalk);
}

.av-arrow-head-muted {
  fill: var(--color-border-strong);
}

.av-arrow-head-red {
  fill: var(--color-accent-display);
}

.av-dot-red {
  fill: var(--color-accent-display);
}

.av-dot-chalk {
  fill: var(--color-bg-chalk);
}

.av-bar-chalk {
  fill: var(--color-bg-chalk);
}

.av-bar-muted {
  fill: var(--color-border-strong);
}

.av-primary {
  fill: var(--color-text-primary);
}

.av-secondary {
  fill: var(--color-text-secondary);
}

.av-muted {
  fill: var(--color-text-muted);
}

.av-inverse {
  fill: var(--color-text-inverse);
}

.av-accent-label {
  fill: var(--color-accent-text);
}

.av-accent-soft {
  fill: var(--color-accent-subtle-text);
}
</style>
