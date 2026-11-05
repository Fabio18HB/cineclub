// Keep the originating app surface when the profile opens nested film details.
export function profileLocation(person,nav=window.history){return {...person,returnIndex:Number(nav.state?.cineclubIndex)||0}}
export function returnFromProfile(person,fallback,nav=window.history){const current=Number(nav.state?.cineclubIndex)||0,target=person?.returnIndex;if(Number.isInteger(target)&&target>=0&&target<current)nav.go(target-current);else fallback()}
