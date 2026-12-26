import './styles.css'
import { Stage } from './stage/stage.ts'
import { form, FORMS } from './content/forms.ts'
await Promise.all([document.fonts.load('900 40px "Noto Serif SC Variable"', '人从众'), document.fonts.load('40px "Huiwen-mincho"', '众')])
import { loadWorld, worldForm, columnsForm, newsForm } from './content/world.ts'
import { webForm } from './content/web.ts'
await loadWorld(); FORMS.world = () => worldForm(); FORMS.worldnews = () => newsForm(); FORMS.columns = () => columnsForm(); FORMS.web = () => webForm(new Set(['power', 'state', 'weber', 'legitimacy', 'realism', 'coup', 'junta', 'marx', 'plurality']))
const st = new Stage(document.getElementById('s')!); st.start()
const w = window as any; w.st = st; w.form = form; w.FORMS = FORMS; w.go = (id: string, o?: any) => st.go(form(id), o)
w.go(new URLSearchParams(location.search).get('f') ?? 'zhong'); w.ready = true
