import React, { useState, useEffect, useRef } from "react";
import Table from "../../../Components/Table/Table";
import { useAuth } from "../../../Context/AuthContext";
import { Table as TableIcon, PieChart, BarChart3 } from "lucide-react";
import PieChartComponent from "../Tax/PieChartComponent";
import apiService from "../../../../apiService";
import { useNavigate } from "react-router-dom";
import StackedBarGraph from "../../../Components/StackedBarGraph";
import { useLoader } from "../../../Context/LoaderContext";
import {
  PageHeader,
  SubHeaderCard,
  CustomButton,
} from "../../../Components/NewLayout";

const DivisionWisePrecentRptDMC = () => {
  const [activeView, setActiveView] = useState("table");
  const [tableData, setTableData] = useState([]);
  const [pieChartData, setPieChartData] = useState([]);
  const [barGraphData, setBarGraphData] = useState([]);
  const tableRef = useRef(null);
  const pieRef = useRef(null);
  const barRef = useRef(null);
  const { setLoading } = useLoader();
  const { user } = useAuth();
  const orgId = user?.data?.OrgId;
  const navigate = useNavigate();
  const flag = import.meta.env.VITE_PROPFLAG || "MobApp";
  const handleGoBack = () => {
    navigate("/propertydashboard");
  };

  const parseDmcPercentResponse = (responseBody) => {
    const { errorcode, message, data: rawData, raw } = responseBody || {};

    let parsedData = rawData;
    if (typeof parsedData === "string") {
      const trimmed = parsedData.trim();
      if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        try {
          parsedData = JSON.parse(trimmed);
        } catch {
          parsedData = trimmed;
        }
      } else {
        parsedData = trimmed;
      }
    }

    if (Array.isArray(parsedData?.jsondata)) {
      const rows = parsedData.jsondata.map((item) => ({
        ...item,
        dmd: parseFloat(item.dmd) || 0,
        coll: parseFloat(item.coll) || 0,
        outst: parseFloat(item.outst) || 0,
        Per: parseFloat(item.Per) || 0,
      }));
      return { rows, errorMsg: null };
    }

    const hashParts =
      typeof raw === "string" && raw.includes("#")
        ? raw.split("#").map((part) => part.trim())
        : [];
    const dataString =
      (typeof parsedData === "string" && parsedData) ||
      (hashParts.length >= 3 ? hashParts.slice(2).join("#") : "");

    if (dataString && (dataString.includes("~") || dataString.includes("$"))) {
      const tildeParts = dataString.split("~");
      const rowsString =
        tildeParts.length > 1 ? tildeParts.slice(1).join("~") : tildeParts[0];
      const tokens = rowsString.split("$").filter((token) => token.trim() !== "");

      const rows = [];
      for (let i = 0; i + 4 < tokens.length; i += 5) {
        const wardToken = tokens[i].trim();
        const dashIndex = wardToken.indexOf("-");
        const ward_id =
          dashIndex !== -1 ? wardToken.slice(0, dashIndex).trim() : wardToken;
        const ward_name =
          dashIndex !== -1
            ? wardToken.slice(dashIndex + 1).trim()
            : wardToken;

        rows.push({
          ward_id,
          ward_name,
          dmd: parseFloat(tokens[i + 1]) || 0,
          coll: parseFloat(tokens[i + 2]) || 0,
          outst: parseFloat(tokens[i + 3]) || 0,
          Per: parseFloat(tokens[i + 4]) || 0,
        });
      }

      if (rows.length > 0) {
        return { rows, errorMsg: null };
      }
    }

    const dollarParts =
      typeof raw === "string" && !raw.includes("#")
        ? raw.split("$").map((part) => part.trim())
        : [];
    const [rawCode, rawMessage] = dollarParts;
    const hashMessage =
      hashParts.length >= 2 && !hashParts[1].toUpperCase().startsWith("SUCCESS")
        ? hashParts[1]
        : "";
    const bodyMessage =
      typeof message === "string" &&
      message.trim() &&
      !message.trim().toUpperCase().startsWith("SUCCESS")
        ? message.trim()
        : "";

    const errorMsg =
      rawMessage ||
      hashMessage ||
      bodyMessage ||
      (dollarParts.length === 1 && rawCode ? rawCode : "") ||
      (errorcode && errorcode !== 9999 ? `Error code: ${errorcode}` : "") ||
      "No data found";

    return { rows: [], errorMsg };
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.userId) return;

      try {
        setLoading(true);
        const payload = {
          Request1: `${flag}$prabhag_demcollper$${user.userId}$~~`,
          Request2: "",
          Request3: "",
          Request4: "",
          Request5: "",
          Request6: "",
          Request7: "",
        };

        const response = await apiService.post("propDMCgeneric-call", payload);
        console.log("res",response)
        const { rows: numericData, errorMsg } = parseDmcPercentResponse(
          response?.data
        );

        if (numericData.length > 0) {
          const totalRow = numericData.reduce(
            (acc, cur) => {
              acc.dmd += cur.dmd;
              acc.coll += cur.coll;
              acc.outst += cur.outst;
              return acc;
            },
            {
              ward_name: "एकूण",
              dmd: 0,
              coll: 0,
              outst: 0,
              Per: 0,
            }
          );
          totalRow.Per = totalRow.dmd ? (totalRow.coll / totalRow.dmd) * 100 : 0;
          totalRow.dmd = Number(totalRow.dmd.toFixed(2));
          totalRow.coll = Number(totalRow.coll.toFixed(2));
          totalRow.outst = Number(totalRow.outst.toFixed(2));
          totalRow.Per = Number(totalRow.Per.toFixed(2));

          setTableData([...numericData, totalRow]);

          setPieChartData(
            numericData.map((item) => ({
              name: item.ward_name,
              y: item.Per,
            }))
          );

          setBarGraphData(
            numericData.map((item) => ({
              category: item.ward_name,
              percentage: Number(item.Per) || 0,
            }))
          );
          tableRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        } else {
          setTableData([]);
          setPieChartData([]);
          setBarGraphData([]);
          alert(errorMsg);
        }
      } catch (error) {
        console.error("Error fetching percent data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const headers = ["Ward", "Demand", "Collection", "Arrears", "Percentage"];

  return (
    <div className="min-h-screen bg-[#eef4ff] font-sans pb-6">
      <PageHeader
        title="Percentage Report"
        subtitle="Property Tax"
        onBack={handleGoBack}
      />

      <SubHeaderCard
        subtitle="Ward"
        title="All Wards"
        infoText="Comparative Information (All amounts shown are in lakhs)"
        className="mt-4"
      />

      <section className="container mx-auto mt-4 px-4">
        <div className="flex justify-center gap-4">
          <CustomButton
            variant="view-toggle"
            active={activeView === "table"}
            onClick={() => {
              setActiveView("table");
              tableRef.current.scrollIntoView({
                behavior: "smooth",
                block: "center"
              })
            }}
            icon={<TableIcon className="w-6 h-6" />}
            title="Table View"
          />

          <CustomButton
            variant="view-toggle"
            active={activeView === "pie"}
            onClick={() => {
              setActiveView("pie");
              pieRef.current.scrollIntoView({
                behavior: "smooth",
                block: "center"
              })
            }}
            icon={<PieChart className="w-6 h-6" />}
            title="Pie Chart View"
          />

          <CustomButton
            variant="view-toggle"
            active={activeView === "bar"}
            onClick={() => {
              setActiveView("bar");
              barRef.current.scrollIntoView({
                behavior: "smooth",
                block: "center"
              })
            }}
            icon={<BarChart3 className="w-6 h-6" />}
            title="Bar Chart View"
          />
        </div>
      </section>

      <section className="container mx-auto mt-4 mb-5 px-4" ref={tableRef}>
        <div className="rounded-[24px] bg-white p-4 sm:p-6 shadow-[0_12px_30px_rgba(0,0,0,0.12)]">
          {/* {activeView === "table" && ( */}
          <Table
            headers={headers}
            data={tableData}
            keyMapping={{
              Ward: "ward_name",
              Demand: "dmd",
              Collection: "coll",
              Arrears: "outst",
              Percentage: "Per",
            }}
            pagination={true}
            rowsPerPage={10}
            customCellRenderer={{
              ward_name: (value, row) => (
                <span
                  style={{
                    color: row.ward_name !== "एकूण" ? "#007bff" : "black",
                    cursor: row.ward_name !== "एकूण" ? "pointer" : "default",
                    textDecoration:
                      row.ward_name !== "एकूण" ? "underline" : "none",
                  }}
                  onClick={() =>
                    row.ward_name !== "एकूण" &&
                    navigate("/DivisionWisePrctPrabhagDMC", {
                      state: { wardId: row.ward_id, wardName: row.ward_name },
                    })
                  }
                >
                  {value}
                </span>
              ),
            }}
          />
        </div>
      </section>
      {/* )} */}
      <section className="container mx-auto mt-4 mb-5 px-4" ref={pieRef}>
        <div className="rounded-[24px] bg-white p-4 sm:p-6 shadow-[0_12px_30px_rgba(0,0,0,0.12)]">
          {/* {activeView === "pie" && ( */}
          <PieChartComponent data={pieChartData} />
          {/* // )} */}
        </div>
      </section>
      <section className="container mx-auto mt-4 mb-5 px-4" ref={barRef}>
        <div className="rounded-[24px] bg-white p-4 sm:p-6 shadow-[0_12px_30px_rgba(0,0,0,0.12)]">
          {/* {activeView === "bar" && ( */}
          <StackedBarGraph
            data={barGraphData}
            yAxisTitle="Percentage (%)"
            seriesConfig={[
              { name: "Percentage", key: "percentage", color: "#3b82f6" },
            ]}
          />
          {/* )} */}
        </div>
      </section>
    </div>
  );
};

export default DivisionWisePrecentRptDMC;

