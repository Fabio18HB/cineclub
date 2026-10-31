// Exit arrows follow visited app tabs, independently of filters and dialogs.
export function createTabTrail(home='explore'){
 const trail=[home];
 const visit=page=>{if(page&&trail.at(-1)!==page){trail.push(page);if(trail.length>50)trail.splice(0,trail.length-50)}};
 return {visit,back(page){visit(page);trail.pop();const target=trail.at(-1)||home;if(!trail.length)trail.push(target);return target===page?home:target}};
}
