var keys = Object.keys(localStorage);
var tokenKeys = keys.filter(function(k){return k.indexOf('token')>-1||k.indexOf('auth')>-1||k.indexOf('session')>-1||k.indexOf('user')>-1||k.indexOf('jwt')>-1});
JSON.stringify({allKeys: keys, tokenKeys: tokenKeys});
