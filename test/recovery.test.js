const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const createUsers = require("../users");

test("anonymous registration keeps account privileges and device recovery checks", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "n1ce-recovery-"));
  try {
    const service = createUsers(root);
    const admin = service.setup(1, { anonymous:true, password:"x" }).user;
    assert.match(admin.username, /^anon-[0-9a-f]{10}$/);
    assert.equal(admin.role, "admin");
    assert.equal(admin.anonymous, true);
    assert.deepEqual(service.setPassword(1,{oldPassword:"x",newPassword:"y"}),{ok:true});
    assert.throws(()=>service.setPassword(1,{oldPassword:"y",newPassword:""}),/Enter a password/);
    assert.throws(() => service.register(1, {}), /Sign out/);
    const user=service.register(2, {anonymous:true, password:"x", role:"admin"}).user;
    assert.equal(user.role, "user");
    assert.notEqual(user.username, admin.username);
    service.logout(2);
    assert.equal(service.login(2,{username:user.username,password:"x"}).user.id,user.id);
    service.logout(2);
    const request = {username:user.username,confirm:user.username};
    await assert.rejects(service.recoverDelete(2,request,async () => false), /account was kept/);
    assert.equal(service.status(2).users.length,2);
    let prompted = false;
    await assert.rejects(service.recoverDelete(2,{username:admin.username,confirm:admin.username},async () => {
      prompted = true;
      return true;
    }), /last administrator/);
    assert.equal(prompted,false);
    await assert.rejects(service.recoverDelete(2,{...request,confirm:"incorrect"},async () => {
      prompted = true;
      return true;
    }), /confirmation/);
    assert.equal(prompted,false);
    await assert.rejects(service.recoverDelete(2,request,async () => {
      service.login(2,{username:user.username,password:"x"});
      return true;
    }), /state changed/);
    service.logout(2);
    assert.deepEqual(await service.recoverDelete(2,request,async username => username === user.username),{ok:true});
    assert.equal(service.status(2).users.length,1);
    assert.equal(fs.existsSync(service._udir(user.id)),false);
  } finally {
    fs.rmSync(root,{recursive:true,force:true});
  }
});
