export interface SubnetResult {
  ip: string;
  mask: string;
  cidr: number;
  network: string;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  hostCount: number;
  totalAddresses: number;
  wildcard: string;
  ipBinary: string;
  maskBinary: string;
  networkBinary: string;
  broadcastBinary: string;
  steps: string[];
}

export interface SubnetTask {
  ip: string;
  mask: string;
  cidr: number;
  solution: SubnetResult;
}

export interface BinaryTask {
  mode: "bin-to-dec" | "dec-to-bin";
  prompt: string;
  answer: string;
  value: number;
  binary: string;
  explanation: string[];
}

export function parseIp(ip: string): number[] | null {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) {
    return null;
  }

  const octets = parts.map((part) => {
    if (!/^\d+$/.test(part.trim())) {
      return Number.NaN;
    }
    return Number(part);
  });

  return octets.every((octet) => Number.isInteger(octet) && octet >= 0 && octet <= 255)
    ? octets
    : null;
}

export function isValidIp(ip: string): boolean {
  return parseIp(ip) !== null;
}

export function ipToInt(octets: number[]): number {
  return (
    ((octets[0] << 24) >>> 0) +
    ((octets[1] << 16) >>> 0) +
    ((octets[2] << 8) >>> 0) +
    octets[3]
  ) >>> 0;
}

export function intToIp(value: number): string {
  return [
    (value >>> 24) & 255,
    (value >>> 16) & 255,
    (value >>> 8) & 255,
    value & 255,
  ].join(".");
}

export function formatBinaryOctet(value: number): string {
  return value.toString(2).padStart(8, "0");
}

export function formatBinaryIpFromOctets(octets: number[]): string {
  return octets.map(formatBinaryOctet).join(".");
}

export function cidrToMaskInt(cidr: number): number {
  if (!Number.isInteger(cidr) || cidr < 0 || cidr > 32) {
    throw new Error("CIDR musi być liczbą od 0 do 32.");
  }
  return cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
}

export function cidrToMaskString(cidr: number): string {
  return intToIp(cidrToMaskInt(cidr));
}

export function maskToCidr(mask: string): number | null {
  const octets = parseIp(mask);
  if (!octets) {
    return null;
  }

  const bits = formatBinaryIpFromOctets(octets).replace(/\./g, "");
  const firstZero = bits.indexOf("0");
  if (firstZero !== -1 && bits.slice(firstZero).includes("1")) {
    return null;
  }
  return firstZero === -1 ? 32 : firstZero;
}

export function resolveCidr(maskOrCidr: string): number | null {
  const normalized = maskOrCidr.trim().replace("/", "");
  if (/^\d+$/.test(normalized)) {
    const cidr = Number(normalized);
    return cidr >= 0 && cidr <= 32 ? cidr : null;
  }
  return maskToCidr(maskOrCidr);
}

function wildcardFromMask(maskInt: number): number {
  return (~maskInt) >>> 0;
}

function binaryLine(label: string, decimal: string, binary: string): string {
  return `${label.padEnd(10)} ${decimal.padEnd(15)} ${binary}`;
}

export function calculateSubnet(ip: string, maskOrCidr: string): SubnetResult {
  const ipOctets = parseIp(ip);
  const cidr = resolveCidr(maskOrCidr);

  if (!ipOctets) {
    throw new Error("Adres IP musi mieć postać czterech oktetów, np. 192.168.1.10.");
  }

  if (cidr === null) {
    throw new Error("Maska musi być poprawną maską podsieci albo zapisem CIDR, np. 255.255.255.0 lub /24.");
  }

  const ipIntValue = ipToInt(ipOctets);
  const maskIntValue = cidrToMaskInt(cidr);
  const wildcardIntValue = wildcardFromMask(maskIntValue);
  const networkIntValue = (ipIntValue & maskIntValue) >>> 0;
  const broadcastIntValue = (networkIntValue | wildcardIntValue) >>> 0;
  const totalAddresses = 2 ** (32 - cidr);
  const hostCount = cidr <= 30 ? totalAddresses - 2 : 0;

  const mask = cidrToMaskString(cidr);
  const network = intToIp(networkIntValue);
  const broadcast = intToIp(broadcastIntValue);
  const firstHost = hostCount > 0 ? intToIp(networkIntValue + 1) : "brak";
  const lastHost = hostCount > 0 ? intToIp(broadcastIntValue - 1) : "brak";
  const wildcard = intToIp(wildcardIntValue);
  const ipBinary = formatBinaryIpFromOctets(ipOctets);
  const maskBinary = formatBinaryIpFromOctets(parseIp(mask)!);
  const networkBinary = formatBinaryIpFromOctets(parseIp(network)!);
  const broadcastBinary = formatBinaryIpFromOctets(parseIp(broadcast)!);

  const steps = [
    "1. Zamień adres IP i maskę na zapis binarny.",
    binaryLine("IP", ip, ipBinary),
    binaryLine("Maska", mask, maskBinary),
    "2. Wykonaj operację AND: 1 AND 1 daje 1, w pozostałych przypadkach powstaje 0.",
    binaryLine("Sieć", network, networkBinary),
    `3. Maska ${mask} ma zapis CIDR /${cidr}, czyli ${cidr} bitów sieci i ${32 - cidr} bitów hosta.`,
    `4. Wildcard to odwrotność maski: ${wildcard}.`,
    `5. Broadcast powstaje po ustawieniu wszystkich bitów hosta na 1: ${broadcast}.`,
    hostCount > 0
      ? `6. Zakres hostów: pierwszy ${firstHost}, ostatni ${lastHost}. Liczba hostów: 2^${32 - cidr} - 2 = ${hostCount}.`
      : "6. Dla /31 i /32 nie liczymy klasycznego zakresu hostów metodą 2^n - 2.",
  ];

  return {
    ip,
    mask,
    cidr,
    network,
    broadcast,
    firstHost,
    lastHost,
    hostCount,
    totalAddresses,
    wildcard,
    ipBinary,
    maskBinary,
    networkBinary,
    broadcastBinary,
    steps,
  };
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateSubnetTask(): SubnetTask {
  const cidr = randomInt(24, 30);
  const third = randomInt(0, 50) * 4;
  const fourth = randomInt(1, 230);
  const templates = [
    `192.168.${third}.${fourth}`,
    `10.${randomInt(0, 15)}.${third}.${fourth}`,
    `172.${randomInt(16, 31)}.${third}.${fourth}`,
  ];
  const ip = templates[randomInt(0, templates.length - 1)];
  const mask = cidrToMaskString(cidr);

  return {
    ip,
    mask,
    cidr,
    solution: calculateSubnet(ip, mask),
  };
}

export function decimalToBinary(value: number): string {
  return formatBinaryOctet(value);
}

export function binaryToDecimal(binary: string): number | null {
  if (!/^[01]{8}$/.test(binary.trim())) {
    return null;
  }
  return Number.parseInt(binary, 2);
}

export function generateBinaryTask(): BinaryTask {
  const value = randomInt(0, 255);
  const binary = decimalToBinary(value);
  const mode = Math.random() > 0.5 ? "dec-to-bin" : "bin-to-dec";
  const weights = [128, 64, 32, 16, 8, 4, 2, 1];
  const activeWeights = binary
    .split("")
    .map((bit, index) => (bit === "1" ? weights[index] : 0))
    .filter(Boolean);

  if (mode === "dec-to-bin") {
    return {
      mode,
      value,
      binary,
      prompt: `Zamień liczbę dziesiętną ${value} na 8-bitowy zapis binarny.`,
      answer: binary,
      explanation: [
        `Wagi bitów w oktecie to: ${weights.join(", ")}.`,
        `Dla ${value} otrzymujemy bity: ${binary}.`,
        "Wynik zawsze zapisujemy jako 8 bitów, więc dodajemy zera z lewej strony, jeśli trzeba.",
      ],
    };
  }

  return {
    mode,
    value,
    binary,
    prompt: `Zamień liczbę binarną ${binary} na zapis dziesiętny.`,
    answer: String(value),
    explanation: [
      `Jedynki stoją przy wagach: ${activeWeights.length ? activeWeights.join(" + ") : "brak"}.`,
      `${activeWeights.length ? activeWeights.join(" + ") : "0"} = ${value}.`,
      `Dlatego ${binary} w systemie dziesiętnym to ${value}.`,
    ],
  };
}
