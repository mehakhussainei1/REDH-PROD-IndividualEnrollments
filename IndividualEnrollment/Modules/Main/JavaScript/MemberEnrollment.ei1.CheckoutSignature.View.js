define('MemberEnrollment.ei1.CheckoutSignature.View', [
    'SCFormView',
    'CheckoutSignature_view.tpl',
    'MemberEnrollment.ei1.SaveSignature.Model',
], function (
    SCFormViewModule,
    CheckoutSignature_view_tpl,
    SaveSignatureModel,
) {
    'use strict';

    var SCView = SCFormViewModule.SCFormView;
    var self =null;

    function CheckoutSignatureView(options) {
        self = this
        this.userProfile = options.userProfile;
        SCView.call(this, new SaveSignatureModel());
        self.container = options.container;
        this.template = CheckoutSignature_view_tpl;
    }

    CheckoutSignatureView.prototype = Object.create(SCView.prototype);
    CheckoutSignatureView.prototype.constructor = CheckoutSignatureView;

    CheckoutSignatureView.prototype.getEvents = function () {
        return {
            'submit form': 'saveForm',
            'click #sign-again': 'resetSignaturePad'
        }
    }

    CheckoutSignatureView.prototype.saveForm = function (e) {
        e.preventDefault();
    
        var self = this;
        var promise = SCView.prototype.saveForm.call(this, e);
    
        promise.then(function (response) {
            var data = $("#signature-pad").jSignature("getData", "image");
            var isSignatureEmpty = $("#signature-pad").jSignature("getData", "native").length === 0; 
    
            $(".sign-before-msg").html('');
    
            if (isSignatureEmpty) {
                $(".signature-pad").after('<p class="sign-before-msg" style="color: red;">Please sign before saving.</p>');
    
                setTimeout(function () {
                    $(".sign-before-msg").fadeOut("slow", function () {
                        $(this).remove();
                    });
                }, 3000);
    
                return; 
            } 
    
            $(".signature-success-msg-div").append('<p class="signature-success-msg" style="color: #097839;">Signature saved successfully!</p>');
            $("#signature-save-msg").hide()
            $('#clear-signature').hide();
            $('#save-signature').hide();
            $("#signature-pad").hide();
            $("#signature-image").attr("src", "data:" + data).show();
            $("#sign-again").show();
            $("#signature-checkbox").prop("checked", true).trigger("change");
    
            // console.log('Signature saved successfully:', response);
    
            var cartComponent = self.container.getComponent("Cart");

            if (!cartComponent) {
                console.error("Cart component is not available.");
                return;
            }
            
            if (typeof cartComponent.setTransactionBodyField !== "function") {
                console.error("setTransactionBodyField is not available.");
                return;
            }
            
            var response = JSON.parse(response);
            
            if (!response.fileId) {
                console.error("fileId is missing:", response);
                return;
            }
            
            var transactionData = {
                fieldId: "custbody_ei1_signature",
                type: "string",
                value: String(response.fileId),
            };
            
            cartComponent.setTransactionBodyField(transactionData)
                .then(function () {
                    console.log("Data sent successfully!");
                })
                .fail(function (error) {
                    console.error("setTransactionBodyField failed:", error);
                });
    
        }).catch(function (error) {
            console.error('Error saving signature:', error);
        });
    
        return promise;
    };

    CheckoutSignatureView.prototype.resetSignaturePad = function (e) {
        e.preventDefault();
        $(".signature-success-msg-div").empty();
        $('#signature-image').hide();
        $('#sign-again').hide();
        $('#signature-pad').show();
        $('#clear-signature').show();
        $('#save-signature').show();
        $("#signature-checkbox").prop("checked", false).trigger("change");
    
        // Reinitialize the signature pad (since it may have been hidden)
        var screenWidth = $(window).width();
        var signWidth = screenWidth < 768 ? screenWidth - 40 
                        : screenWidth <  1024 ? 400 
                        : screenWidth <  820 ? 350 
                        : screenWidth <  1048 ? 545 
                        : 685;
        var signHeight = 150;
    
        $("#signature-pad").jSignature("destroy");
        $("#signature-pad").jSignature({ 'width': signWidth, 'height': signHeight });
    };
    
    

    CheckoutSignatureView.prototype.getFormValues = function (form) {
       
        // if (!image) {
        //     return false;
        // }

        var dataUrl = $("#signature-pad").jSignature("getData", "image"); 

        var imageBase64 = dataUrl[1]; // Extract base64



        return {
            image: imageBase64, // Send base64 
            userProfile: this.userProfile
        };
    }

    CheckoutSignatureView.prototype.getContext = function () {
        return {
            userProfile :this.userProfile,
        }
    }

    return CheckoutSignatureView
})
