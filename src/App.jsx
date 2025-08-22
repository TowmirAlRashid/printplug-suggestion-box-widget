import {
  Box,
  FormLabel,
  TextField,
  Typography,
  Autocomplete,
  Button,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

const ZOHO = window.ZOHO;

function App() {
  const [initialized, setInitialized] = useState(false); // initialize the widget

  useEffect(() => {
    // initialize the app.
    ZOHO.embeddedApp.on("PageLoad", function (data) {
      setInitialized(true);
    });

    ZOHO.embeddedApp.init();
  }, []);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      Name: "",
      Date: dayjs().format("YYYY-MM-DD"), // ✅ set today's date as default
      Suggestion: "",
      ResponseRequested: null,
    },
  });

  const onSubmit = async (data) => {
    let recordData = {
      Name1: data?.Name || "",
      Date: dayjs(data?.Date).format("YYYY-MM-DD"),
      Suggestion: data?.Suggestion || "",
      Response_Requested: data?.ResponseRequested || "",
    };
    const submitResp = await ZOHO.CRM.API.insertRecord({
      Entity: "Suggestions",
      APIData: recordData,
      Trigger: ["workflow"],
    });
    if (submitResp?.data?.[0]?.code === "SUCCESS") {
      // need to open the new record in a new tab
      const recordId = submitResp?.data?.[0]?.details?.id;
      const recordUrl =
        "https://crm.zoho.com/crm/org774017204/tab/CustomModule7/" + recordId;
      window.open(recordUrl, "_blank");
      window.location.reload();
    }
  };

  if (initialized) {
    return (
      <Box sx={{ width: "100%" }}>
        <Box sx={{ width: "80%", mx: "auto", mt: 4 }}>
          <Typography
            sx={{ textAlign: "center", fontSize: "1.8rem", fontWeight: "bold" }}
          >
            Suggestion Box Form
          </Typography>

          <Box
            sx={{ width: "60%", mx: "auto", mt: 4 }}
            component="form"
            onSubmit={handleSubmit(onSubmit)}
          >
            <Controller
              control={control}
              name="Name"
              defaultValue={""}
              render={({ field }) => (
                <TextField
                  size="small"
                  id="Name"
                  variant="outlined"
                  fullWidth
                  {...field}
                  label="Name"
                  sx={{ mb: 3 }}
                />
              )}
            />

            <Box sx={{ mb: "1rem" }}>
              <FormLabel
                id="date"
                sx={{ mb: "10px", color: "black", display: "block" }}
              >
                Date
              </FormLabel>
              <Controller
                name="Date"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      value={dayjs(field.value)} // ✅ show today's date initially
                      onChange={(newValue) =>
                        field.onChange(dayjs(newValue).format("YYYY-MM-DD"))
                      }
                      renderInput={(params) => (
                        <TextField
                          id="Date"
                          variant="outlined"
                          fullWidth
                          {...params}
                        />
                      )}
                    />
                  </LocalizationProvider>
                )}
              />
            </Box>

            <Controller
              control={control}
              name={`Suggestion`}
              defaultValue=""
              rules={{ required: "Suggestion is required" }}
              render={({ field }) => (
                <TextField
                  multiline
                  rows={3}
                  size="small"
                  id="Suggestion"
                  variant="outlined"
                  fullWidth
                  label="Suggestion"
                  {...field}
                  sx={{ mb: "1rem", mt: "5px" }}
                  error={!!errors.Suggestion} // ✅ red error border
                  helperText={errors.Suggestion?.message} // ✅ error message
                />
              )}
            />

            <Controller
              control={control}
              name="ResponseRequested"
              rules={{ required: true }}
              render={({ field }) => (
                <Autocomplete
                  {...field}
                  id="ResponseRequested"
                  size="small"
                  options={["Yes", "No"]}
                  getOptionLabel={(option) => option}
                  onChange={(_, data) => field.onChange(data)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      sx={{ mb: "0.8rem", mt: "5px" }}
                      label="Response Requested?"
                      error={!!errors.ResponseRequested}
                    />
                  )}
                />
              )}
            />

            <Box
              sx={{
                m: "1rem 0",
                display: "flex",
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                gap: "1rem",
              }}
            >
              <Button
                onClick={() => {
                  ZOHO.CRM.UI.Popup.close();
                  window.location.reload();
                }}
                variant="outlined"
              >
                Cancel
              </Button>

              <Button
                variant="contained"
                type="submit"
                loadingPosition="start"
                // disabled={loading}
              >
                Submit Suggestion
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>
    );
  }
}

export default App;
