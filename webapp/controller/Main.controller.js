sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/Label",
    "com/piggypay/piggypayment/model/formatter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/unified/FileUploader"
], function (Controller, MessageBox, MessageToast,Dialog, TextArea,Button, Label,formatter,Filter,FilterOperator,FileUploader) {
    "use strict";

    return Controller.extend("com.piggypay.piggypayment.controller.Main", {

        formatter: formatter,

        onInit: function () {

            var oViewModel = new sap.ui.model.json.JSONModel({
                totalVendors: 0,
                pendingCount: 0,
                releasedCount: 0,
                reprocessCount: 0
            });

            this.getView().setModel(oViewModel, "viewModel");

            this._loadKPIs();
        },

        onUpdateFinished: function () {

            var oTable = this.byId("vendorTable");

            oTable.getItems().forEach(function (oItem) {

                var oData = oItem.getBindingContext().getObject();

                if (oData.PiggyStatus === "C") {

                    oItem.addStyleClass("completedRow");

                } else {

                    oItem.removeStyleClass("completedRow");

                }

            });

        },
        _loadKPIs: function () {

            var oModel = this.getOwnerComponent().getModel();

            oModel.read("/ZC_PIGGI_PAYMENT", {

                success: function (oData) {

                    var aData = oData.results;

                    var iTotal = aData.length;
                    var iPending = 0;
                    var iReleased = 0;
                    var iReprocess = 0;

                    aData.forEach(function (oRow) {

                        if (oRow.PiggyStatus === "I") {
                            iPending++;
                        }

                        if (oRow.PiggyStatus === "C") {
                            iReleased++;
                        }

                        if (oRow.PiggyStatus === "R") {
                            iReprocess++;
                        }

                    });

                    var oViewModel = this.getView().getModel("viewModel");

                    oViewModel.setProperty("/totalVendors", iTotal);
                    oViewModel.setProperty("/pendingCount", iPending);
                    oViewModel.setProperty("/releasedCount", iReleased);
                    oViewModel.setProperty("/reprocessCount", iReprocess);

                }.bind(this)

            });
        },

        onSearch: function (oEvent) {
            var sValue = oEvent.getParameter("newValue");

            var oFilter = new sap.ui.model.Filter(
                "VendorCode",
                sap.ui.model.FilterOperator.Contains,
                sValue
            );

            this.byId("vendorTable")
                .getBinding("items")
                .filter([oFilter]);

        },

        onSelectionChange: function () {

    var oTable = this.byId("vendorTable");

    setTimeout(function () {

        oTable.getItems().forEach(function (oItem) {

            var oData = oItem.getBindingContext().getObject();

            if (oData.PiggyStatus === "C") {
                oItem.setSelected(false);
            }

        });

    }, 0);

},

        onRelease: function () {

            var oTable = this.byId("vendorTable");
            var aItems = oTable.getSelectedItems();
            var that = this;

            if (aItems.length === 0) {
                MessageToast.show("Please select a record");
                return;
            }

            var oData = aItems[0].getBindingContext().getObject();

            if (oData.PiggyStatus !== "I") {
                MessageBox.error(
                    "Only initiated records can be released."
                );
                that.byId("vendorTable").removeSelections(true);
                return;
            }

            var oRemarks = new TextArea({
                width: "90%",
                rows: 5,
                placeholder: "Enter Remarks"
            }).addStyleClass("sapUiSmallMarginBegin sapUiSmallMarginEnd");

            

            var oDialog = new Dialog({
                title: "Release Vendor",
            
                contentWidth: "500px",
                contentHeight: "250px",
                draggable: true,
                resizable: true,

                content: [

                    new sap.m.VBox({

                        width: "100%",

                        items: [

                            new Label({
                                text: "Remarks",
                                design: "Bold"
                            }).addStyleClass("sapUiSmallMarginBegin"),

                            oRemarks

                        ]

                    }).addStyleClass("sapUiSmallMarginTop")

                ],
                                    


                beginButton: new Button({
                    text: "Release",
                    type: "Emphasized",

                    press: function () {

                        var sRemarks = oRemarks.getValue();

                        this._saveRelease(
                            oData,
                            sRemarks
                        );

                        oDialog.close();

                    }.bind(this)

                }),

                endButton: new Button({

                    text: "Cancel",

                    press: function () {
                        that.byId("vendorTable").removeSelections(true);
                        oDialog.close();
                    
                    }

                })

            });

            oDialog.open();

        },

        onRelease1: function () {

            var oTable = this.byId("vendorTable");
            var aItems = oTable.getSelectedItems();

            if (aItems.length === 0) {
                MessageToast.show("Please select a record");
                return;
            }

            var oData = aItems[0].getBindingContext().getObject();

            if (oData.PiggyStatus !== "I") {
                MessageBox.error(
                    "Only initiated records can be released."
                );
                return;
            }

            var oRemarks = new TextArea({
                width: "90%",
                rows: 5,
                placeholder: "Enter Remarks"
            }).addStyleClass(
                "sapUiSmallMarginBegin sapUiSmallMarginEnd"
            );

            var oFileUploader = new sap.ui.unified.FileUploader({
                width: "90%",
                buttonText: "Browse",
                placeholder: "Select PDF File",
                fileType: ["pdf"],
                sameFilenameAllowed: true,

                typeMissmatch: function () {
                    MessageBox.error(
                        "Only PDF files are allowed."
                    );
                }
            }).addStyleClass(
                "sapUiSmallMarginBegin sapUiSmallMarginEnd"
            );

            var oDialog = new Dialog({

                title: "Release Vendor",

                contentWidth: "600px",
                contentHeight: "400px",

                draggable: true,
                resizable: true,

                content: [

                    new sap.m.VBox({

                        width: "100%",

                        items: [

                            new Label({
                                text: "Remarks",
                                design: "Bold"
                            }).addStyleClass(
                                "sapUiSmallMarginBegin"
                            ),

                            oRemarks,

                            new Label({
                                text: "Attachment (PDF Only)",
                                design: "Bold"
                            }).addStyleClass(
                                "sapUiSmallMarginBegin sapUiMediumMarginTop"
                            ),

                            oFileUploader

                        ]

                    }).addStyleClass(
                        "sapUiSmallMarginTop"
                    )

                ],

                beginButton: new Button({

                    text: "Release",
                    type: "Emphasized",

                    press: function () {

                        var sRemarks = oRemarks.getValue();

                        var oFile =
                            oFileUploader.getFocusDomRef().files[0];

                        if (oFile) {

                            console.log(
                                "Selected File:",
                                oFile.name
                            );

                            MessageToast.show(
                                "PDF Selected: " + oFile.name
                            );
                        }

                        this._saveRelease(
                            oData,
                            sRemarks
                        );

                        oDialog.close();

                    }.bind(this)

                }),

                endButton: new Button({

                    text: "Cancel",

                    press: function () {
                        oDialog.close();
                    }

                })

            });

            oDialog.open();

        },

        _saveRelease: function (oData, sRemarks) {

            var oModel = this.getOwnerComponent().getModel("writeModel");

            var oPayload = {
                VendorCode: oData.VendorCode,
                CompanyCode: oData.CompanyCode,
                Remarks: sRemarks,
                Status: "C"
            };

            oModel.create("/PiggiReleaseSet", oPayload, {

                success: function () {

                    MessageToast.show(
                        "Vendor Released Successfully"
                    );
                    var oTable = this.byId("vendorTable");
                    oTable.removeSelections(true);
                    oTable.getBinding("items").refresh();
                    this._loadKPIs();

                }.bind(this),

                error: function () {

                    MessageBox.error(
                        "Release Failed"
                    );

                }

            });

        },

        onReprocess: function () {

            var oTable = this.byId("vendorTable");
            var aItems = oTable.getSelectedItems();
            var that = this;

            if (aItems.length === 0) {
                MessageToast.show("Please select a record");
                return;
            }

            var oData = aItems[0].getBindingContext().getObject();

            if (oData.PiggyStatus !== "I") {
                MessageBox.error(
                    "Only Intiated records can be reprocess."
                );
                that.byId("vendorTable").removeSelections(true);
                return;
            }

            var oRemarks = new TextArea({
                width: "90%",
                rows: 5,
                placeholder: "Enter Remarks"
            }).addStyleClass("sapUiSmallMarginBegin sapUiSmallMarginEnd");

            

            var oDialog = new Dialog({
                title: "Reprocess",
            
                contentWidth: "500px",
                contentHeight: "250px",
                draggable: true,
                resizable: true,

                content: [

                    new sap.m.VBox({

                        width: "100%",

                        items: [

                            new Label({
                                text: "Remarks",
                                design: "Bold"
                            }).addStyleClass("sapUiSmallMarginBegin"),

                            oRemarks

                        ]

                    }).addStyleClass("sapUiSmallMarginTop")

                ],
                                    


                beginButton: new Button({
                    text: "Reprocess",
                    type: "Emphasized",

                    press: function () {

                        var sRemarks = oRemarks.getValue();

                        this._saveReprocess(
                            oData,
                            sRemarks
                        );

                        oDialog.close();

                    }.bind(this)

                }),

                endButton: new Button({

                    text: "Cancel",

                    press: function () {
                        that.byId("vendorTable").removeSelections(true);
                        oDialog.close();
                    }

                })

            });

            oDialog.open();

        },

        _saveReprocess: function (oData, sRemarks) {

            var oModel = this.getOwnerComponent().getModel("writeModel");

            var oPayload = {
                VendorCode: oData.VendorCode,
                CompanyCode: oData.CompanyCode,
                Remarks: sRemarks,
                Status: "R"
            };

            oModel.create("/PiggiReleaseSet", oPayload, {

                success: function () {

                    MessageToast.show(
                        "Payment request sent for reprocessing."
                    );
                    var oTable = this.byId("vendorTable");
                    oTable.removeSelections(true);
                    oTable.getBinding("items").refresh();
                    this._loadKPIs();

                }.bind(this),

                error: function () {

                    MessageBox.error(
                        "Release Failed"
                    );

                }

            });

        },
        onTotalPress: function () {
            this.byId("vendorTable")
                .getBinding("items")
                .filter([]);
        },
        onPendingPress: function () {

            var oFilter = new sap.ui.model.Filter(
                "PiggyStatus",
                sap.ui.model.FilterOperator.EQ,
                "I"
            );

            this.byId("vendorTable")
                .getBinding("items")
                .filter([oFilter]);

        },
        onCompletedPress: function () {
            var oFilter = new sap.ui.model.Filter(
                "PiggyStatus",
                sap.ui.model.FilterOperator.EQ,
                "C"
            );

            this.byId("vendorTable")
                .getBinding("items")
                .filter([oFilter]);

        },
        onReprocessTilePress: function () {

            var oFilter = new sap.ui.model.Filter(
                "PiggyStatus",
                sap.ui.model.FilterOperator.EQ,
                "R"
            );

            this.byId("vendorTable")
                .getBinding("items")
                .filter([oFilter]);

        },

    });
});