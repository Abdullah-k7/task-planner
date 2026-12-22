<template>
  <nav class="filter-nav">
    <button @click="updateFilter('all')" :class="{ activ: current === 'all' }">
      All
    </button>
    <button @click="updateFilter('completed')" :class="{ activ: current === 'completed' }">
      completed
    </button>
    <button @click="updateFilter('ongoing')" :class="{ activ: current === 'ongoing' }">
      ongoing
    </button>
  </nav>
</template>

<script>
export default {
  props: ["current"],
  methods: {
    updateFilter(by) {
      this.$emit("filterChange", by);
    },
  },
};
</script>

<style>
.filter-nav button {
  background: none;
  border: none;
  color: #bbb;
  outline: none;
  text-transform: uppercase;
  margin-right: 10px;
  font-size: 12px;
  letter-spacing: 1px;
  font-weight: bold;
  cursor: pointer;
}

.filter-nav button.activ {
  color: #555;
}
</style>
