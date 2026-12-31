export default function Portrait({src,name}){
  return src ? <div className="portrait portrait-photo">
    <img src={src} alt={name} width={874} height={898}/>
  </div> : <div className="portrait portrait-empty" role="img" aria-label="Reserved space for profile photograph"/>;
}
