type Proof = { time: number; nonce: number };
export function validProof(url: string, proof: Proof): Promise<boolean>;
export function solveProof(url: string): Promise<Proof>;
