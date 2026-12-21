<!-- The wordmark's second line. Both sister sites carry one: the name, then
     in small caps what the thing actually is, so the header says it before
     any page does. It sits in the nav-bar-title-after slot so it is real
     markup rather than a CSS ::after, and aria-hidden because the accessible
     name of that link is already "pgRDF". -->
<template>
  <span class="nt" aria-hidden="true">meaning, inside Postgres</span>
</template>

<style scoped>
.nt{
  display:none;
  font:600 9.5px/1 var(--vp-font-family-base);
  letter-spacing:.14em;text-transform:uppercase;
  color:var(--pg-label);white-space:nowrap;
  margin-left:11px;padding-left:11px;margin-right:6px;
  border-left:1px solid var(--pg-rule2);
}
/* Only once there is room for it. Below that the wordmark stands alone. */
@media (min-width:860px){ .nt{display:inline-block} }
</style>
