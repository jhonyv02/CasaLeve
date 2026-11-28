import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createInitialAppState} from '../data/seedData';
import {privateWorkspace,restoreWorkspace} from './cloudWorkspace';
const identity={id:'test-user-2',email:'test@example.invalid'};
test('private workspace excludes commerce, admin, ranking identities',()=>{
 const initial=createInitialAppState('br',false,false);
 const payload=privateWorkspace(initial) as Record<string,unknown>;
 assert.equal(payload.payments,undefined);assert.equal(payload.adminAudit,undefined);assert.equal(payload.realUsersCount,undefined);
 assert.equal((payload.user as Record<string,unknown>).id,undefined);assert.equal((payload.user as Record<string,unknown>).email,undefined);
});
test('workspace restore binds identity to signed in account',()=>{
 const initial=createInitialAppState('mx',false,false);initial.user.name='Test';
 const payload={...privateWorkspace(initial),payments:[{id:'fake'}],demoMode:true,realUsersCount:500};
 const restored=restoreWorkspace(payload,identity,'br');assert.equal(restored.user.id,identity.id);assert.equal(restored.user.email,identity.email);assert.equal(restored.user.name,'Test');assert.equal(restored.user.market,'mx');assert.equal(restored.demoMode,false);assert.equal(restored.user.isAdminMode,false);assert.equal(restored.user.privacyPublicRanking,false);assert.deepEqual(restored.payments,[]);assert.equal(restored.realUsersCount,0);
});
test('demo state cannot sync',()=>{assert.throws(()=>privateWorkspace(createInitialAppState('br',true,true)));});
test('unknown workspace version rejected',()=>{assert.throws(()=>restoreWorkspace({version:99,user:{}},identity,'br'));});
