import { expect } from "chai";
import { describe, it } from "mocha";
import {
  hashToScalar,
  hashToPoint,
  hashToScalarFromGroup,
  RandomHex,
  randomBI,
  VectorPowers,
  VectorScalar,
  VectorAdd,
  VectorSub,
  InnerProduct,
  Hadamard
} from "../src/crypto";
import { g } from "../src/constants";
import { Point } from "@noble/secp256k1";

describe("Crypto Functions", function () {
  describe("hashToScalar", function () {
    it("should return a valid bigint", function () {
      const result = hashToScalar("test data");
      expect(typeof result).to.equal("bigint");
      expect(result > BigInt(0)).to.be.true;
    });

    it("should produce different results for different inputs", function () {
      const result1 = hashToScalar("input1");
      const result2 = hashToScalar("input2");
      expect(result1).to.not.equal(result2);
    });

    it("should produce consistent results for same input", function () {
      const input = "consistent input";
      const result1 = hashToScalar(input);
      const result2 = hashToScalar(input);
      expect(result1).to.equal(result2);
    });
  });

  describe("hashToPoint", function () {
    it("should return a valid Point", function () {
      const result = hashToPoint("test data");
      expect(result).to.be.instanceOf(Point);
      expect(typeof result.x).to.equal("bigint");
      expect(typeof result.y).to.equal("bigint");
    });

    it("should produce different points for different inputs", function () {
      const point1 = hashToPoint("input1");
      const point2 = hashToPoint("input2");
      expect(point1.equals(point2)).to.be.false;
    });
  });

  describe("hashToScalarFromGroup", function () {
    it("should return a valid bigint from a Point", function () {
      const point = g;
      const result = hashToScalarFromGroup(point);
      expect(typeof result).to.equal("bigint");
      expect(result > BigInt(0)).to.be.true;
    });
  });

  describe("RandomHex", function () {
    it("should generate hex strings of correct length", function () {
      const result = RandomHex(32);
      expect(typeof result).to.equal("string");
      expect(result.length).to.be.at.most(32);
      // Should only contain hex characters
      expect(/^[0-9a-f]*$/i.test(result)).to.be.true;
    });

    it("should generate different values on each call", function () {
      const result1 = RandomHex(32);
      const result2 = RandomHex(32);
      expect(result1).to.not.equal(result2);
    });
  });

  describe("randomBI", function () {
    it("should generate random bigints", function () {
      const result = randomBI();
      expect(typeof result).to.equal("bigint");
      expect(result > BigInt(0)).to.be.true;
    });

    it("should generate different values on each call", function () {
      const result1 = randomBI();
      const result2 = randomBI();
      expect(result1).to.not.equal(result2);
    });
  });

  describe("Vector Operations", function () {
    describe("VectorPowers", function () {
      it("should generate correct powers of a base", function () {
        const base = BigInt(2);
        const size = 5;
        const result = VectorPowers(base, size);
        
        expect(result).to.have.length(size);
        expect(result[0]).to.equal(BigInt(1));  // 2^0 = 1
        expect(result[1]).to.equal(BigInt(2));  // 2^1 = 2
        expect(result[2]).to.equal(BigInt(4));  // 2^2 = 4
        expect(result[3]).to.equal(BigInt(8));  // 2^3 = 8
        expect(result[4]).to.equal(BigInt(16)); // 2^4 = 16
      });
    });

    describe("VectorScalar", function () {
      it("should multiply vector by scalar", function () {
        const vector = [BigInt(1), BigInt(2), BigInt(3)];
        const scalar = BigInt(5);
        const result = VectorScalar(vector, scalar);
        
        expect(result).to.deep.equal([BigInt(5), BigInt(10), BigInt(15)]);
      });
    });

    describe("VectorAdd", function () {
      it("should add two vectors element-wise", function () {
        const a = [BigInt(1), BigInt(2), BigInt(3)];
        const b = [BigInt(4), BigInt(5), BigInt(6)];
        const result = VectorAdd(a, b);
        
        expect(result[0]).to.equal(BigInt(5));
        expect(result[1]).to.equal(BigInt(7));
        expect(result[2]).to.equal(BigInt(9));
      });

      it("should throw error for incompatible vector sizes", function () {
        const a = [BigInt(1), BigInt(2)];
        const b = [BigInt(1), BigInt(2), BigInt(3)];
        
        expect(() => VectorAdd(a, b)).to.throw("Incompatible sizes of vector input");
      });
    });

    describe("VectorSub", function () {
      it("should subtract two vectors element-wise", function () {
        const a = [BigInt(10), BigInt(8), BigInt(6)];
        const b = [BigInt(4), BigInt(3), BigInt(2)];
        const result = VectorSub(a, b);
        
        expect(result[0]).to.equal(BigInt(6));
        expect(result[1]).to.equal(BigInt(5));
        expect(result[2]).to.equal(BigInt(4));
      });
    });

    describe("InnerProduct", function () {
      it("should compute correct inner product", function () {
        const a = [BigInt(1), BigInt(2), BigInt(3)];
        const b = [BigInt(4), BigInt(5), BigInt(6)];
        const result = InnerProduct(a, b);
        
        // 1*4 + 2*5 + 3*6 = 4 + 10 + 18 = 32
        expect(result).to.equal(BigInt(32));
      });
    });

    describe("Hadamard", function () {
      it("should compute element-wise multiplication", function () {
        const a = [BigInt(2), BigInt(3), BigInt(4)];
        const b = [BigInt(5), BigInt(6), BigInt(7)];
        const result = Hadamard(a, b);
        
        expect(result).to.deep.equal([BigInt(10), BigInt(18), BigInt(28)]);
      });
    });
  });
});
