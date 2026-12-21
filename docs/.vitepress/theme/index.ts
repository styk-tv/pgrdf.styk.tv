import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import './custom.css'

import NavTagline from './components/NavTagline.vue'

import VacuousPass      from './components/VacuousPass.vue'
import MaterializerDiff from './components/MaterializerDiff.vue'
import TypedRefusal     from './components/TypedRefusal.vue'
import RunHere          from './components/RunHere.vue'
import TheLoop          from './components/TheLoop.vue'
import ErrorTriage      from './components/ErrorTriage.vue'
import ClosureRounds    from './components/ClosureRounds.vue'
import SparqlToSql      from './components/SparqlToSql.vue'
import TwoTables        from './components/TwoTables.vue'
import DigestProof      from './components/DigestProof.vue'
import WatchItRead      from './components/WatchItRead.vue'
import WatchItCarve     from './components/WatchItCarve.vue'
import WatchItJudge     from './components/WatchItJudge.vue'
import WatchItNotSay    from './components/WatchItNotSay.vue'
import WatchItTarget    from './components/WatchItTarget.vue'
import WatchItMiss      from './components/WatchItMiss.vue'
import WatchItMatch     from './components/WatchItMatch.vue'
import WatchItTell      from './components/WatchItTell.vue'
import WatchItConclude  from './components/WatchItConclude.vue'
import WatchItStop      from './components/WatchItStop.vue'
import WatchItOrder     from './components/WatchItOrder.vue'
import WatchItWalk      from './components/WatchItWalk.vue'
import WatchItScope     from './components/WatchItScope.vue'
import WhereTheTimeGoes from './components/WhereTheTimeGoes.vue'
import WatchItClose     from './components/WatchItClose.vue'
import WatchItList      from './components/WatchItList.vue'
import WatchItWarn      from './components/WatchItWarn.vue'
import WatchItOff       from './components/WatchItOff.vue'
import WatchItType      from './components/WatchItType.vue'
import WatchItPlan      from './components/WatchItPlan.vue'
import WatchItMerge     from './components/WatchItMerge.vue'

export default {
  extends: DefaultTheme,

  // The header carries the wordmark's second line, the way both sister sites
  // do. A slot, not a CSS ::after, so it is in the DOM and can be inspected.
  Layout: () => h(DefaultTheme.Layout, null, {
    'nav-bar-title-after': () => h(NavTagline),
  }),

  enhanceApp({ app }) {
    // The mechanics. Each one is a flat SVG you can operate; none of them
    // is a picture of a process, they run the process.
    app.component('VacuousPass', VacuousPass)
    app.component('MaterializerDiff', MaterializerDiff)
    app.component('TypedRefusal', TypedRefusal)
    app.component('RunHere', RunHere)
    app.component('TheLoop', TheLoop)
    app.component('ErrorTriage', ErrorTriage)
    app.component('ClosureRounds', ClosureRounds)
    app.component('SparqlToSql', SparqlToSql)
    app.component('TwoTables', TwoTables)
    app.component('DigestProof', DigestProof)
    app.component('WatchItRead', WatchItRead)
    app.component('WatchItCarve', WatchItCarve)
    app.component('WatchItJudge', WatchItJudge)
    app.component('WatchItNotSay', WatchItNotSay)
    app.component('WatchItTarget', WatchItTarget)
    app.component('WatchItMiss', WatchItMiss)
    app.component('WatchItMatch', WatchItMatch)
    app.component('WatchItTell', WatchItTell)
    app.component('WatchItConclude', WatchItConclude)
    app.component('WatchItStop', WatchItStop)
    app.component('WatchItOrder', WatchItOrder)
    app.component('WatchItWalk', WatchItWalk)
    app.component('WatchItScope', WatchItScope)
    app.component('WhereTheTimeGoes', WhereTheTimeGoes)
    app.component('WatchItClose', WatchItClose)
    app.component('WatchItList', WatchItList)
    app.component('WatchItWarn', WatchItWarn)
    app.component('WatchItOff', WatchItOff)
    app.component('WatchItType', WatchItType)
    app.component('WatchItPlan', WatchItPlan)
    app.component('WatchItMerge', WatchItMerge)
  },
}
