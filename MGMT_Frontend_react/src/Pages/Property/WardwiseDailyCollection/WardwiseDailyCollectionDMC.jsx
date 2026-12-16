import React, { useRef, useState } from "react";
import { Formik, Form } from "formik";
import TableComponent from "../../../Components/TableComponent";
import { Table as TableIcon, PieChart, BarChart3, Repeat } from "lucide-react";
import CalenderComponent from "../../../Components/CalenderComponent";
import { formatDateForAPI } from "../../../utils/dateUtils";
import apiService from "../../../../apiService";
import PieChartComp from "../../../Components/PieChart";
import BarGraphComponent from "../../../Components/BarGraphComponent";
import { useLoader } from "../../../Context/LoaderContext";
import { useAuth } from "../../../Context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  PageHeader,
  FormLayoutCard,
  CalendarInput,
  SubHeaderCard,
  CustomButton,
} from "../../../Components/NewLayout";

const WardwiseDailyCollectionDMC = () => {
  const { user } = useAuth();
  const userId = user?.userId;
  const { setLoading } = useLoader();
  const navigate = useNavigate();
  const [initialView, setInitialView] = useState(false);
  const tableHeader = ["Ward", "Arrears", "Current", "Total"];
  const tableKeyMapping = {
    Ward: "ward_name",
    Arrears: "arrears",
    Current: "current",
    Total: "total",
  };
  const [chartData, setChartData] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [barGraphData, setBarGraphData] = useState([]);
  const tableRef = useRef(null);
  const pieRef = useRef(null);
  const barRef = useRef(null);
  const [initialValues] = useState({
    from: new Date(),
    to: new Date(),
  });
  const flag = import.meta.env.VITE_PROPFLAG || "MobApp";
  const [activeView, setActiveView] = useState("table");

  const parseDmcDailyCollectionResponse = (responseBody) => {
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
        ward_id: item.ward_id,
        ward_name: item.ward_name,
        arrears: parseFloat(item.Arrears ?? item.arrears) || 0,
        current: parseFloat(item.Current ?? item.current) || 0,
        total: parseFloat(item.total) || 0,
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
      for (let i = 0; i + 3 < tokens.length; i += 4) {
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
          arrears: parseFloat(tokens[i + 1]) || 0,
          current: parseFloat(tokens[i + 2]) || 0,
          total: parseFloat(tokens[i + 3]) || 0,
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

  const handleSubmit = async (values) => {
    if (!userId) {
      alert("UserId is not set");
      return;
    }
    try {
      setLoading(true);
      const payload = {
        Request1: `${flag}$MIS_DailyCollPrabhag$${userId}$~${formatDateForAPI(
          values.from
        )}~${formatDateForAPI(values.to)}`,
        Request2: "",
        Request3: "",
        Request4: "",
        Request5: "",
        Request6: "",
        Request7: "",
      };
      const res = await apiService.post("propDMCgeneric-call", payload);
      const { rows, errorMsg } = parseDmcDailyCollectionResponse(res?.data);

      if (rows.length > 0) {
        setInitialView(true);
        setTableData(rows);
        const bothChartData = rows.map((item) => ({
          value: Number(item.total),
          label: item.ward_name,
        }));
        setChartData(bothChartData);
        setBarGraphData(bothChartData);
        setTimeout(() => {
          tableRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }, 100);
      } else {
        setTableData([]);
        setBarGraphData([]);
        setChartData([]);
        alert(errorMsg);
      }
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoBack = () => {
    navigate("/propertydashboard");
  };

  const totalAmount = tableData.reduce(
    (sum, item) => sum + (Number(item.total) || 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#eef4ff] font-sans pb-6">
      <PageHeader
        title="Wardwise Daily Collection"
        subtitle="Property Tax"
        onBack={handleGoBack}
      />

      <Formik initialValues={initialValues} onSubmit={handleSubmit}>
        {({ setFieldValue, values, handleSubmit: formikSubmit }) => (
          <Form onSubmit={formikSubmit}>
            <FormLayoutCard
              onSubmit={formikSubmit}
              actionButtonText="पहा"
              actionButtonIcon={<Repeat className="w-5 h-5" />}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <CalendarInput label="दिनांक पासून">
                  <CalenderComponent
                    name="from"
                    selectedDate={values.from}
                    autoSelectToday={false}
                    setSelectedDate={(date) => {
                      setFieldValue("from", date);
                    }}
                  />
                </CalendarInput>

                <CalendarInput label="दिनांक पर्यंत">
                  <CalenderComponent
                    name="to"
                    selectedDate={values.to}
                    autoSelectToday={false}
                    setSelectedDate={(date) => {
                      setFieldValue("to", date);
                    }}
                  />
                </CalendarInput>
              </div>
            </FormLayoutCard>

            {initialView && (
              <>
                <SubHeaderCard
                  subtitle="Ward"
                  title="All Wards"
                  infoText={`${formatDateForAPI(values.from)} - ${formatDateForAPI(values.to)} (All amounts shown are in lakhs)`}
                  value={totalAmount > 0 ? `₹${totalAmount.toFixed(2)} L` : "Total"}
                  className="mt-4"
                />

                <section className="container mx-auto mt-4 px-4">
                  <div className="flex justify-center gap-4">
                    <CustomButton
                      variant="view-toggle"
                      active={activeView === "table"}
                      onClick={() => {
                        setActiveView("table");
                        tableRef.current?.scrollIntoView({
                          behavior: "smooth",
                          block: "center",
                        });
                      }}
                      icon={<TableIcon className="w-6 h-6" />}
                      title="Table View"
                    />

                    <CustomButton
                      variant="view-toggle"
                      active={activeView === "pie"}
                      onClick={() => {
                        setActiveView("pie");
                        pieRef.current?.scrollIntoView({
                          behavior: "smooth",
                          block: "center",
                        });
                      }}
                      icon={<PieChart className="w-6 h-6" />}
                      title="Pie Chart View"
                    />

                    <CustomButton
                      variant="view-toggle"
                      active={activeView === "bar"}
                      onClick={() => {
                        setActiveView("bar");
                        barRef.current?.scrollIntoView({
                          behavior: "smooth",
                          block: "center",
                        });
                      }}
                      icon={<BarChart3 className="w-6 h-6" />}
                      title="Bar Chart View"
                    />
                  </div>
                </section>
              </>
            )}
          </Form>
        )}
      </Formik>

      {initialView && (
        <>
          <section className="container mx-auto mt-4 mb-5 px-4" ref={tableRef}>
            <div className="rounded-[24px] bg-white p-4 sm:p-6 shadow-[0_12px_30px_rgba(0,0,0,0.12)]">
              <TableComponent
                data={tableData}
                headers={tableHeader}
                keyMapping={tableKeyMapping}
                pagination={true}
                rowsPerPage={10}
              />
            </div>
          </section>
          <section className="container mx-auto mt-4 mb-5 px-4" ref={pieRef}>
            <div className="rounded-[24px] bg-white p-4 sm:p-6 shadow-[0_12px_30px_rgba(0,0,0,0.12)]">
              <PieChartComp
                data={chartData}
                title="Tax"
                description="Tax report"
              />
            </div>
          </section>
          <section className="container mx-auto mt-4 mb-5 px-4" ref={barRef}>
            <div className="rounded-[24px] bg-white p-4 sm:p-6 shadow-[0_12px_30px_rgba(0,0,0,0.12)]">
              <BarGraphComponent
                data={barGraphData}
                title="Wardwise Daily Collection"
                description="Daily collection report"
              />
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default WardwiseDailyCollectionDMC;
