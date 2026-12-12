import { readFileSync } from 'node:fs';
import theme from '../content/theme.json';
import Controls from './components/Controls';
import './layout.css';
const fragment = name => ({__html:readFileSync('content/'+name+'.html','utf8')});
export default function Layout({children}) {
  return <html lang="en" data-palette="sage" className={theme} suppressHydrationWarning><head>
    <link rel="stylesheet" href="/design/3ni67letqywz1.css"/><link rel="stylesheet" href="/design/03htmu0omnva6.css"/>
  </head><body><a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
    <div dangerouslySetInnerHTML={fragment('header')}/>{children}
    <div dangerouslySetInnerHTML={fragment('footer')}/><Controls/></body></html>;
}
