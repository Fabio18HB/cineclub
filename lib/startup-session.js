// Consume the early same-origin request once. Session data is never persisted.
export async function startupSession(fallback,browser=typeof window==='undefined'?null:window){
 const early=browser?.__cinectraStartupSession;
 if(browser)delete browser.__cinectraStartupSession;
 return early?await early:await fallback();
}
