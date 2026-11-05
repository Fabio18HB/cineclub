import {Avatar} from './profile-features';
export function ProfileHeader({user,onEdit,actions}){
 return <section className="profile-overview" aria-label="Cabeçalho do perfil"><div className="profile-cover">{user.banner?<img className="profile-banner-image" src={user.banner} alt={'Banner de '+user.name}/>:<span>YOUR LIFE, FRAME BY FRAME.</span>}</div><div className="profile-heading"><Avatar person={user} className="profile-avatar" fallback="brand"/><div><h1>{user.name}</h1><p>{user.bio||'Uma boa história sempre encontra a gente.'}</p></div>{actions?<span className="profile-visitor-actions">{actions}</span>:onEdit?<button className="secondary" onClick={onEdit}>Editar perfil</button>:null}</div></section>
}
