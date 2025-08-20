"use strict";
exports.__esModule = true;
var assert = require("assert");
var address = require("address");
function test_LongTermKeyPair() {
    var lTKP = null;
    lTKP = address.longTermKeyGen();
    assert.notEqual(lTKP, null);
}
function test_oneTimePKGen() {
    var lTKP = null;
    var oTPKgen = null;
    lTKP = address.longTermKeyGen();
    oTPKgen = address.oneTimePKGen(lTKP.publicKey);
    assert.notEqual(lTKP, null);
    assert.notEqual(oTPKgen, null);
}
function test_oneTimeSKGen() {
    var lTKP = null;
    var oTPKgen = null;
    var oTSKgen = null;
    lTKP = address.longTermKeyGen();
    oTPKgen = address.oneTimePKGen(lTKP.publicKey);
    oTSKgen = address.oneTimeSKGen(oTPKgen, lTKP.privateKey);
    assert.notEqual(lTKP, null);
    assert.notEqual(oTPKgen, null);
    assert.notEqual(oTSKgen, null);
}
function test_mint() {
    var amount = 1000.5;
    var _mint = null;
    _mint = address.mint(amount);
    assert.notEqual(_mint, null);
}
function test_accountGen() {
    var lTKP = null;
    var oTPKgen = null;
    var oTSKgen = null;
    lTKP = address.longTermKeyGen();
    oTPKgen = address.oneTimePKGen(lTKP.publicKey);
    oTSKgen = address.oneTimeSKGen(oTPKgen, lTKP.privateKey);
    assert.notEqual(lTKP, null);
    assert.notEqual(oTPKgen, null);
    assert.notEqual(oTSKgen, null);
    var amount = 1000.5;
    var _mint = null;
    _mint = address.mint(amount);
    assert.notEqual(_mint, null);
    var _accountGen = null;
    _accountGen = address.accountGen(oTSKgen, oTPKgen, _mint, amount);
    assert.notEqual(_accountGen, null);
}
function test_addressGen() {
    var lTKP = null;
    var oTPKgen = null;
    lTKP = address.longTermKeyGen();
    oTPKgen = address.oneTimePKGen(lTKP.publicKey);
    assert.notEqual(lTKP, null);
    assert.notEqual(oTPKgen, null);
    var _address = null;
    _address = address.addressGen(oTPKgen);
    assert.notEqual(_address, null);
}
function runTests() {
    test_LongTermKeyPair();
    test_oneTimePKGen();
    test_oneTimeSKGen();
    test_mint();
    test_accountGen();
    test_addressGen();
}
runTests();
