const axios = require("axios");
const { XMLParser } = require("fast-xml-parser");

const propDMCGenericCallURL =
    process.env.propDMCGenericCallURL ||
    "http://35.154.212.154/Service.svc";

const escapeXml = (value) =>
    String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");

let soapCallQueue = Promise.resolve();

const enqueueSoapCall = (fn) => {
    const next = soapCallQueue.then(fn, fn);
    soapCallQueue = next.catch(() => { });
    return next;
};

const normalizeXmlRows = (rows) => {
    if (!rows) return null;
    const list = Array.isArray(rows) ? rows : [rows];
    return { jsondata: list };
};

const parseResultData = (rawData, parser) => {
    if (rawData === undefined || rawData === null) {
        return rawData;
    }

    if (typeof rawData === "object") {
        if (Array.isArray(rawData)) {
            return { jsondata: rawData };
        }
        const tableRows =
            rawData?.NewDataSet?.Table ??
            rawData?.DocumentElement?.Table ??
            rawData?.Table;
        if (tableRows) {
            return normalizeXmlRows(tableRows);
        }
        return rawData;
    }

    const trimmed = String(rawData).trim();
    if (!trimmed) {
        return {};
    }

    try {
        const parsedJson = JSON.parse(trimmed);
        return Array.isArray(parsedJson) ? { jsondata: parsedJson } : parsedJson;
    } catch {
        // Not JSON; check if payload is nested XML
    }

    if (trimmed.startsWith("<")) {
        const parsedXml = parser.parse(trimmed);
        const tableRows =
            parsedXml?.NewDataSet?.Table ??
            parsedXml?.DocumentElement?.Table ??
            parsedXml?.Table;
        if (tableRows) {
            return normalizeXmlRows(tableRows);
        }
        if (parsedXml?.jsondata) {
            return Array.isArray(parsedXml.jsondata)
                ? parsedXml
                : { ...parsedXml, jsondata: [parsedXml.jsondata] };
        }
        return parsedXml;
    }

    return rawData;
};

const propDMCGenericCall = async (req, res) => {
    try {
        const {
            Request1,
            Request2 = "?",
            Request3 = "?",
            Request4 = "?",
            Request5 = "?",
            Request6 = "?",
            Request7 = "?",
        } = req.body;

        if (!Request1) {
            return res.status(400).json({
                message: "Missing required fields",
            });
        }

        // 1. Build SOAP XML request
        const xmlBody = `
      <soapenv:Envelope
        xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
        xmlns:tem="http://tempuri.org/">

        <soapenv:Header/>

        <soapenv:Body>
          <tem:CallGenricFetch>
            <tem:Request1>${escapeXml(Request1)}</tem:Request1>
            <tem:Request2>${escapeXml(Request2)}</tem:Request2>
            <tem:Request3>${escapeXml(Request3)}</tem:Request3>
            <tem:Request4>${escapeXml(Request4)}</tem:Request4>
            <tem:Request5>${escapeXml(Request5)}</tem:Request5>
            <tem:Request6>${escapeXml(Request6)}</tem:Request6>
            <tem:Request7>${escapeXml(Request7)}</tem:Request7>
          </tem:CallGenricFetch>
        </soapenv:Body>

      </soapenv:Envelope>
        `.trim();

        // 2. Call SOAP API (serialized to avoid concurrent .NET Service.svc collisions)
        const apiRes = await enqueueSoapCall(() =>
            axios.post(
                propDMCGenericCallURL,
                xmlBody,
                {
                    headers: {
                        "Content-Type": "text/xml; charset=utf-8",
                        SOAPAction:
                            "http://tempuri.org/IService/CallGenricFetch",
                    },
                    timeout: 20000,
                    responseType: "text",
                }
            )
        );

        // 3. Convert XML response into JSON
        const parser = new XMLParser({
            ignoreAttributes: false,
            removeNSPrefix: true,
            parseTagValue: false,
        });

        const parsedResponse = parser.parse(apiRes.data);

        const soapBody = parsedResponse?.Envelope?.Body;

        if (soapBody?.Fault) {
            return res.status(502).json({
                message:
                    soapBody.Fault?.faultstring ||
                    soapBody.Fault?.Reason?.Text ||
                    "SOAP Fault returned from API",
                fault: soapBody.Fault,
            });
        }

        const result =
            soapBody?.CallGenricFetchResponse
                ?.CallGenricFetchResult;

        if (result === undefined || result === null) {
            return res.status(502).json({
                message: "Invalid response from SOAP API",
            });
        }

        // 4. Extract error code, message and data
        if (typeof result === "string" && result.includes("#")) {
            const [errorCode, message, ...resultParts] = result.split("#");
            const rawData = resultParts.join("#");
            const data = parseResultData(rawData, parser);

            return res.status(200).json({
                errorcode: Number(errorCode),
                message,
                userConfig: {},
                data,
                raw: result,
            });
        }

        if (typeof result === "string" && /^\d+\$/.test(result)) {
            const [errorCode, message] = result.split("$");
            if (Number(errorCode) === 0) {
                return res.status(200).json({
                    errorcode: 0,
                    message: message || "Service error",
                    userConfig: {},
                    data: result,
                    raw: result,
                });
            }
        }

        const data = parseResultData(result, parser);

        // 5. Return response
        return res.status(200).json({
            errorcode: 9999,
            message: "Success",
            userConfig: {},
            data,
            raw: result,
        });

    } catch (err) {
        console.error(
            "propDMCGenericCall API error:",
            err?.response?.data || err.message
        );

        return res.status(500).json({
            message: "Server error",
            error: err?.response?.data || err.message,
        });
    }
};

module.exports = { propDMCGenericCall };