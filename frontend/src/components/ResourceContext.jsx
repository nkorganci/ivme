import {useEffect,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {api,qs} from '../api.js';
import {RESOURCE_HOME} from './ResourcesNavigation.jsx';
import {MAX_CATEGORY_SELECTION} from '../categorySelection.js';

/** Reads the public presentation projection; never copies analysis or answer data. */
export default function ResourceContext({itemKey,onLoaded,compact=false}) {
  const [item,setItem]=useState(null);
  useEffect(()=>{let active=true;setItem(null);onLoaded?.(null);api.get('/api/learning-resources/item'+qs({key:itemKey}))
    .then(v=>{if(active){setItem(v);onLoaded?.(v);}}).catch(()=>{});return()=>{active=false;};},[itemKey,onLoaded]);
  return <ResourceContextDetails item={item} compact={compact} />;
}

export function ResourceContextDetails({ item, compact = false }) {
  const {search}=useLocation();
  if(!item)return null;
  const selected=new URLSearchParams(search).getAll('categoryId');
  const all=[...new Set(item.labels.assignments.filter(a=>a.relation!=='PREREQUISITE').map(a=>a.categoryId))];
  const categoryId=selected.length?selected:all.length<=MAX_CATEGORY_SELECTION?all:[];
  const params=new URLSearchParams(search);
  const context={categoryId,includeCandidates:params.get('includeCandidates')!=='false',match:params.get('match')||params.get('categoryMatch')||'ANY'};
  const links=<div>{[['PDF','PDF'],['VIDEO','Video'],['NOTE','Ders notu']].map(([kind,label])=>
      <Link className="btn btn-secondary btn-sm" key={kind} to={RESOURCE_HOME+qs({...context,kind})}>{label}</Link>)}
      <Link className="btn btn-secondary btn-sm" to={'/calisma/yeni'+qs({...context,categoryMatch:context.match})}>Bu konudan pratik</Link></div>;
  if(compact)return <section className="resource-context resource-context-compact">
    <p className="muted small" title={item.displayTitle || item.originalTitle}>{item.displayTitle || item.originalTitle}</p>
    <details><summary>Kaynaklar</summary><div className="resource-context-menu">
      {item.manualReview && <p className="muted small">{item.manualReview.label}</p>}{links}
    </div></details>
  </section>;
  return <section className="resource-context">
    <p className="muted small">{item.displayTitle || item.originalTitle}</p>
    {item.manualReview && <p className="muted small">{item.manualReview.label}</p>}
    {links}
  </section>;
}
