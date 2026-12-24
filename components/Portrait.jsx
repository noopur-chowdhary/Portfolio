export default function Portrait({src,name}){
  /* Place a real photograph in public/images/profile.jpg (or png/webp). */
  return src ? <img className="portrait" src={src} alt={name} width={108} height={108}/> :
    <div className="portrait portrait-empty" role="img" aria-label="Reserved space for profile photograph"/>;
}
