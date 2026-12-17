import React, { useEffect, useRef, useState } from "react";
import Label from "../../../Components/Label/Label";
import InputField from "../../../Components/InputField/InputField";
import { Field, Form, Formik, ErrorMessage } from "formik";
import { ValidationSchemas } from "../../../HOC/Validation/Validation";
import { inputHandlers } from "../../../HOC/Validation/InputValidations";
import RadioButton from "../../../Components/RadioButton/RadioButton";
import { useLanguage } from "../../../Context/LanguageProvider";
import Table from "../../../Components/Table/Table";
import apiService from "../../../../apiService";
import { useLoader } from "../../../Context/LoaderContext";
import { useAuth } from "../../../Context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import {
  PageHeader,
  FormLayoutCard,
} from "../../../Components/NewLayout";

const DefaulterListPropDMC = () => {
  const { translate } = useLanguage();
  const { setLoading } = useLoader();
  const { user } = useAuth();
  const tableRef = useRef(null);
  const userid = user?.userId || "";
  const navigate = useNavigate();
  const flag = import.meta.env.VITE_PROPFLAG || import.meta.env.VITE_FLAG || "MobApp";
  const [tableData, setTableData] = useState([]);
  const [prabhagOptions, setPrabhagOptions] = useState([]);
  const headers = [
    "Name",
    "Zone",
    "Block",
    "Property No.",
    "Arrears",
    "Current",
    "Total",
    "Mobile",
  ];

  const handleGoBack = () => {
    navigate("/propertydashboard");
  };

  const toast = (msg) => alert(msg);

  const parsePrabhagList = (responseBody) => {
    const { data: rawData, raw } = responseBody || {};

    if (Array.isArray(rawData?.jsondata)) {
      return rawData.jsondata.map((item) => ({
        value: String(item.ward_id ?? item.prabhag_id ?? item.id ?? ""),
        label: String(item.ward_name ?? item.prabhag_name ?? item.name ?? ""),
      }));
    }

    const hashParts =
      typeof raw === "string" && raw.includes("#")
        ? raw.split("#").map((part) => part.trim())
        : [];
    const dataString =
      (typeof rawData === "string" && rawData.trim()) ||
      (hashParts.length >= 3 ? hashParts.slice(2).join("#").trim() : "");

    if (!dataString) return [];

    return dataString
      .split("$")
      .map((token) => token.trim())
      .filter(Boolean)
      .map((token) => {
        const dashIndex = token.indexOf("-");
        const value =
          dashIndex !== -1 ? token.slice(0, dashIndex).trim() : token;
        const label =
          dashIndex !== -1 ? token.slice(dashIndex + 1).trim() : token;
        return { value, label };
      })
      .sort((a, b) =>
        a.label.localeCompare(b.label, undefined, { numeric: true })
      );
  };

  const parseDefaulterResponse = (responseBody) => {
    const { errorcode, message, data: rawData, raw } = responseBody || {};

    if (Array.isArray(rawData?.jsondata)) {
      return { rows: rawData.jsondata, errorMsg: null };
    }

    const hashParts =
      typeof raw === "string" && raw.includes("#")
        ? raw.split("#").map((part) => part.trim())
        : [];
    const dataString =
      (typeof rawData === "string" && rawData) ||
      (hashParts.length >= 3 ? hashParts.slice(2).join("#") : "");

    if (dataString && dataString.includes("$")) {
      const tokens = dataString.split("$");
      if (tokens.length > 0 && tokens[tokens.length - 1] === "") {
        tokens.pop();
      }

      const rows = [];
      for (let i = 0; i + 8 < tokens.length; i += 9) {
        rows.push({
          prop_owner: tokens[i].trim(),
          zonename: tokens[i + 1].trim(),
          blockname: tokens[i + 2].trim(),
          propno: tokens[i + 3].trim(),
          pbaltax: tokens[i + 4].trim(),
          baltax: tokens[i + 5].trim(),
          total: tokens[i + 6].trim(),
          mobile: tokens[i + 8].trim(),
        });
      }

      if (rows.length > 0) {
        return { rows, errorMsg: null };
      }
    }

    const bodyMessage =
      typeof message === "string" &&
        message.trim() &&
        !message.trim().toUpperCase().startsWith("SUCCESS")
        ? message.trim()
        : "";

    return {
      rows: [],
      errorMsg:
        bodyMessage ||
        (errorcode && errorcode !== 9999 ? `Error code: ${errorcode}` : "") ||
        "No data found.",
    };
  };

  useEffect(() => {
    if (!userid) return;
    let isActive = true;

    const fetchPrabhagList = async () => {
      try {
        const { data } = await apiService.post("propDMCgeneric-call", {
          Request1: `${flag}$Prabhag_List$${userid}$`,
          Request2: "",
          Request3: "",
          Request4: "",
          Request5: "",
          Request6: "",
          Request7: "",
        });

        if (isActive && data?.errorcode === 9999) {
          setPrabhagOptions(parsePrabhagList(data));
        }
      } catch (error) {
        console.error("Error fetching Prabhag list:", error);
      }
    };

    fetchPrabhagList();
    return () => {
      isActive = false;
    };
  }, [userid, flag]);

  const handleSubmit = async (values) => {
    const { amount, demand, number, prabhag } = values;

    try {
      setLoading(true);

      const payload = {
        Request1: `${flag}$Defaulter_List$${userid}$${number}~${prabhag}~${amount}~${demand}~~`,
        Request2: "",
        Request3: "",
        Request4: "",
        Request5: "",
        Request6: "",
        Request7: "",
      };

      const { data } = await apiService.post("propDMCgeneric-call", payload);
      const { rows, errorMsg } = parseDefaulterResponse(data);

      if (rows.length > 0) {
        setTableData(rows);
        setTimeout(() => {
          tableRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }, 100);
      } else {
        setTableData([]);
        toast(errorMsg);
      }
    } catch (error) {
      console.error(error);
      toast("Error fetching data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#eef4ff] font-sans pb-6">
      <PageHeader
        title="Defaulter List"
        subtitle="Property Tax"
        onBack={handleGoBack}
      />

      <Formik
        initialValues={{
          amount: "",
          number: "",
          prabhag: "",
          demand: 1,
          usageType: 1,
          buildType: 1,
        }}
        validationSchema={ValidationSchemas(translate).CollectionEntry}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({
          setFieldValue,
          values,
          handleSubmit: formikSubmit,
        }) => {
          return (
            <Form onSubmit={formikSubmit}>
              <FormLayoutCard
                onSubmit={formikSubmit}
                actionButtonText="Search"
                actionButtonIcon={<Search className="w-5 h-5" />}
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-4">
                      <div>
                        <Label text="No. of Entries :" required />
                        <Field
                          name="number"
                          className="form-select"
                          component={InputField}
                          type="text"
                          placeholder="Enter Top Count"
                        />
                        <ErrorMessage
                          name="number"
                          component="div"
                          className="text-red-500 text-sm mt-1"
                        />
                      </div>

                      <div>
                        <Label text="Prabhag :" />
                        <Field
                          name="prabhag"
                          component={InputField}
                          type="dropdown"
                          options={prabhagOptions}
                          placeholder="Select Prabhag"
                        />
                      </div>
                    </div>

                    <div>
                      <Label text="Amount :" required />
                      <Field
                        name="amount"
                        className="form-select"
                        component={InputField}
                        restrictInput={inputHandlers.integer}
                        type="text"
                        placeholder="₹ Amount"
                      />
                      <ErrorMessage
                        name="amount"
                        component="div"
                        className="text-red-500 text-sm mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label text="Type :" required />
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: "Total", value: 1 },
                        { label: "Arrears", value: 2 },
                        { label: "Current", value: 3 },
                      ].map((item) => (
                        <RadioButton
                          key={item.value}
                          name="demand"
                          label={item.label}
                          value={item.value}
                          checked={values.demand === item.value}
                          onChange={() => setFieldValue("demand", item.value)}
                        />
                      ))}
                    </div>
                    <ErrorMessage
                      name="demand"
                      component="div"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>

                  <div>
                    <Label text="Residency Type :" required />
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: "All", value: 1 },
                        { label: "Residential", value: 2 },
                        { label: "Commercial", value: 3 },
                      ].map((item) => (
                        <RadioButton
                          key={item.value}
                          name="usageType"
                          label={item.label}
                          value={item.value}
                          checked={values.usageType === item.value}
                          onChange={() => setFieldValue("usageType", item.value)}
                        />
                      ))}
                    </div>
                    <ErrorMessage
                      name="usageType"
                      component="div"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>

                  <div>
                    <Label text="Authorization :" required />
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: "All", value: 1 },
                        { label: "Authorized", value: 2 },
                        { label: "Unauthorized", value: 3 },
                      ].map((item) => (
                        <RadioButton
                          key={item.value}
                          name="buildType"
                          label={item.label}
                          value={item.value}
                          checked={values.buildType === item.value}
                          onChange={() => setFieldValue("buildType", item.value)}
                        />
                      ))}
                    </div>
                    <ErrorMessage
                      name="buildType"
                      component="div"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>
                </div>
              </FormLayoutCard>
            </Form>
          );
        }}
      </Formik>

      {tableData.length > 0 && (
        <section className="container mx-auto mt-4 mb-5 px-4" ref={tableRef}>
          <div className="rounded-[24px] bg-white p-4 sm:p-6 shadow-[0_12px_30px_rgba(0,0,0,0.12)]">
            <Table
              headers={headers}
              data={tableData}
              keyMapping={{
                Name: "prop_owner",
                Zone: "zonename",
                Block: "blockname",
                "Property No.": "propno",
                Arrears: "pbaltax",
                Current: "baltax",
                Total: "total",
                Mobile: "mobile",
              }}
              pagination={true}
              rowsPerPage={10}
              columnStyles={{
                Name: { textAlign: "left" },
              }}
              customCellRenderer={{
                prop_owner: (value) => (
                  <div className="text-left">{value || "-"}</div>
                ),
              }}
            />
          </div>
        </section>
      )}
    </div>
  );
};

export default DefaulterListPropDMC;

