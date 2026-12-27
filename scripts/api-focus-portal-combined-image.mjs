/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
/** Finite packed successor: preserve predecessor observation checks and source closure. */
import {lifecycleImage} from './api-main-lifecycle-image.mjs';
import {qualifyCombinedArtifactSubject} from './api-combined-d70-image.mjs';
import {API_DIALOG_CLOSE_ARIA_SHA,DIALOG_CLOSE_ARIA_IMAGE} from './api-dialog-close-aria-image.mjs';
import {
 DIALOG_INERT_FOCUS_IMAGE, DIALOG_INERT_FOCUS_SOURCES,
} from './api-dialog-inert-focus-image.mjs';
import {hasDialogInertFocusImage} from './api-select-modal-ownership-image.mjs';
import {readFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';

const sha=x=>createHash('sha256').update(x).digest('hex');
const snapshot=join(dirname(fileURLToPath(import.meta.url)),'../compatibility/rc/qualification/api-focus-portal-combined-v1/source-transitions.json.gz');
const bundles={dialog:'02cbd08f4d1e656cbbfb08e80fa6dd9606222ace6e600b0f7b777642f17b03ac',tabs:'d272c01799c1cb542e95f819b90b71fb68e89ee4b713b136c59629e8de8f8ed4'};
export function qualifyFocusPortalCombinedImage(context,family,observedBundle){try{
 const root=context.packageRoot,archive=readFileSync(context.tarball),subject=qualifyCombinedArtifactSubject(archive,root);
 if(!subject)return false;
 const bytes=readFileSync(snapshot);if(sha(bytes)!=='da5457ef151100cc03f7b383bf32c034f995c07bab72fd667b2ebed5cfd65a57')return false;
 const data=JSON.parse(gunzipSync(bytes))[family],path=join(root,'fesm2022/ngx-compat-material-legacy-legacy-'+family+'.mjs'),bundle=readFileSync(path),mapBytes=readFileSync(path+'.map'),map=JSON.parse(mapBytes);
 const dialogInert=family==='dialog'&&hasDialogInertFocusImage(subject.artifact_sha256);
 const dialogClose=family==='dialog'&&(dialogInert||subject.artifact_sha256===API_DIALOG_CLOSE_ARIA_SHA);
 const tabImage=family==='tabs' && lifecycleImage(subject.artifact_sha256, 'tabs');
 const image=tabImage || (dialogInert?DIALOG_INERT_FOCUS_IMAGE:dialogClose?DIALOG_CLOSE_ARIA_IMAGE:null);
 const expectedBundle=image?.bundle??bundles[family];
 const expectedMap=image?.sourceMap??data.new_map_sha256;
 if(data.new_bundle_sha256!==bundles[family]||sha(bundle)!==expectedBundle||sha(mapBytes)!==expectedMap
  ||(observedBundle!==undefined&&observedBundle!==expectedBundle)
  ||!isDeepStrictEqual(map.sources,data.sources)||map.sourcesContent.length!==data.prior.length)return false;
 for(let i=0;i<data.sources.length;i++){
  const prior=data.prior[i],transitions=data.transitions[data.sources[i]]||[];let offset=0,result='';
  for(const [start,end,oldText,newText] of transitions){if(start<offset||prior.slice(start,end)!==oldText)return false;result+=prior.slice(offset,start)+newText;offset=end;}
  result+=prior.slice(offset);
  const current=map.sourcesContent[i];
  const inertSource=dialogInert&&DIALOG_INERT_FOCUS_SOURCES[data.sources[i].split('/legacy-dialog/')[1]];
  if(tabImage&&data.sources[i].endsWith('/legacy-tabs/internal/tab-body-base.ts')){
   if(sha(result)!==tabImage.before || sha(current)!==tabImage.source)return false;
  }else if(dialogClose&&data.sources[i].endsWith('/legacy-dialog/dialog-content-directives.ts')){
   if(sha(result)!==DIALOG_CLOSE_ARIA_IMAGE.sourceBefore||sha(current)!==DIALOG_CLOSE_ARIA_IMAGE.sourceAfter)return false;
  }else if(inertSource){
   if(sha(result)!==inertSource.before||sha(current)!==inertSource.after)return false;
  }else if(result!==current)return false;
 }
 return true;
 }catch{return false;}}
