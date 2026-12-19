import { defineBackend } from "@aws-amplify/backend";
import { Aspects, type IAspect } from "aws-cdk-lib";
import { CfnFunction } from "aws-cdk-lib/aws-lambda";
import type { IConstruct } from "constructs";
import { auth } from "./auth/resource.js";
import { data } from "./data/resource.js";
import { storage } from "./storage/resource.js";

const backend = defineBackend({
  auth,
  data,
  storage,
});

/**
 * This AWS account caps Lambda memory at 512 MB. Amplify's data construct
 * creates an internal BucketDeployment Lambda with 1536 MB, which fails to
 * deploy. Clamp every generated Lambda to the account limit.
 */
const MAX_LAMBDA_MEMORY_MB = 512;

class ClampLambdaMemory implements IAspect {
  visit(node: IConstruct): void {
    if (node instanceof CfnFunction) {
      const memory = node.memorySize;
      if (typeof memory === "number" && memory > MAX_LAMBDA_MEMORY_MB) {
        node.memorySize = MAX_LAMBDA_MEMORY_MB;
      }
    }
  }
}

// Nested stacks (auth, data, storage) are children of the root stack,
// so applying the aspect at the root covers all of them.
Aspects.of(backend.stack).add(new ClampLambdaMemory());
