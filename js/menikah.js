/**
 * Wedding Invitation Main JavaScript
 * Mahela & Aloka Wedding
 */

(function($) {
  "use strict";

  // 1. Guest Name from URL Parameter (?to=Name or ?name=Name)
  function getGuestName() {
    try {
      var urlParams = new URLSearchParams(window.location.search);
      var guest = urlParams.get("to") || urlParams.get("name") || urlParams.get("guest");
      if (guest) {
        var cleanGuest = decodeURIComponent(guest.replace(/\+/g, " "));
        $("#cover-guest-name").text(cleanGuest);
      }
    } catch (e) {
      console.log("URL param error", e);
    }
  }

  // 2. Music Player Control Function
  window.toggleMusic = function() {
    var audio = document.getElementById("wedding-audio");
    var btn = document.getElementById("music-toggle-btn");
    if (!audio) return;

    if (audio.paused) {
      audio.play().then(function() {
        if (btn) {
          btn.classList.add("is-playing");
          btn.innerHTML = '<i class="fas fa-compact-disc"></i>';
        }
      }).catch(function(err) {
        console.warn("Audio play blocked or unavailable:", err);
      });
    } else {
      audio.pause();
      if (btn) {
        btn.classList.remove("is-playing");
        btn.innerHTML = '<i class="fas fa-play"></i>';
      }
    }
  };

  // 2. Global Open Function — Royal Maroon & Gold Seal Opening Experience
  var _envelopeOpening = false;
  var _envelopeDone = false;

  window._triggerEnvelopeOpen = function(e) {
    if (e) {
      if (e.stopPropagation) e.stopPropagation();
      if (e.preventDefault) e.preventDefault();
    }

    if (_envelopeOpening || _envelopeDone) return;
    _envelopeOpening = true;

    var $cover = $("#invitation-cover");
    var $box = $("#royal-envelope-box");
    var $seal = $("#btn-open-invitation");

    // Phase 1: Wax Seal pops with smooth scale & rotation (0ms)
    if ($seal.length) {
      $seal.addClass("popped");
    }

    // Play Background Wedding Music
    try {
      var audio = document.getElementById("wedding-audio");
      var musicBtn = document.getElementById("music-toggle-btn");
      if (audio) {
        audio.play().then(function() {
          if (musicBtn) {
            musicBtn.classList.add("is-playing");
            musicBtn.innerHTML = '<i class="fas fa-compact-disc"></i>';
          }
        }).catch(function(err) {});
      }
    } catch (err) {}

    // Phase 2: Split top & bottom flaps & elevate the reveal sheet (400ms)
    setTimeout(function() {
      $box.addClass("box-opened");
    }, 400);

    // Phase 3: Transition smoothly into main wedding website (3200ms)
    setTimeout(function() {
      $("body").removeClass("cover-active");
      $cover.addClass("royal-opened");

      if (window.AOS) {
        window.AOS.refresh();
      }
    }, 3200);

    // Phase 4: Final cleanup
    setTimeout(function() {
      $cover.css("display", "none");
      _envelopeOpening = false;
      _envelopeDone = true;
    }, 4300);
  };

  window.openInvitation = window._triggerEnvelopeOpen;

  // 4. Document Ready Initializations
  $(document).ready(function() {
    getGuestName();

    // Attach click directly
    $("#btn-open-invitation, .royal-top-pill").on("click", function(e) {
      window.openInvitation(e);
    });

    $("#music-toggle-btn").on("click", function(e) {
      e.preventDefault();
      e.stopPropagation();
      window.toggleMusic();
    });

    // Synchronize button state if audio is paused or played by system/browser
    var weddingAudio = document.getElementById("wedding-audio");
    if (weddingAudio) {
      weddingAudio.addEventListener("play", function() {
        var btn = document.getElementById("music-toggle-btn");
        if (btn) {
          btn.classList.add("is-playing");
          btn.innerHTML = '<i class="fas fa-compact-disc"></i>';
        }
      });
      weddingAudio.addEventListener("pause", function() {
        var btn = document.getElementById("music-toggle-btn");
        if (btn) {
          btn.classList.remove("is-playing");
          btn.innerHTML = '<i class="fas fa-play"></i>';
        }
      });
    }

    // Mobile Navigation Toggle
    $(".navbar-burger").on("click", function() {
      var target = $(this).data("target");
      $(this).toggleClass("is-active");
      $("#" + target).toggleClass("is-active");
    });

    // Close Mobile Nav when any nav item clicked
    $("#mobile-nav a.navbar-item").on("click", function() {
      $(".navbar-burger").removeClass("is-active");
      $("#mobile-nav").removeClass("is-active");
    });

    // Smooth Anchor Scrolling
    $(document).on("click", 'a[href^="#"]', function(event) {
      var target = $(this.getAttribute("href"));
      if (target.length) {
        event.preventDefault();
        $("html, body").stop().animate({
          scrollTop: target.offset().top - 20
        }, 700);
      }
    });

    // Scroll to Top Listener
    $(window).on("scroll", function() {
      var toTop = $("#toTop");
      if ($(this).scrollTop() > 300) {
        toTop.fadeIn(200).css("display", "flex");
      } else {
        toTop.fadeOut(200);
      }
    });

    // 5. Gallery Lightbox Handlers
    window.openLightbox = function(src, caption) {
      var lightbox = document.getElementById("gallery-lightbox");
      var img = document.getElementById("lightbox-img");
      var cap = document.getElementById("lightbox-caption");
      if (lightbox && img) {
        img.src = src;
        if (cap) cap.textContent = caption || "";
        lightbox.classList.add("is-active");
        $("body").css("overflow", "hidden");
      }
    };

    window.closeLightbox = function() {
      var lightbox = document.getElementById("gallery-lightbox");
      if (lightbox) {
        lightbox.classList.remove("is-active");
        $("body").css("overflow", "auto");
      }
    };

    // Close lightbox on Escape key
    $(document).on("keydown", function(e) {
      if (e.key === "Escape") {
        window.closeLightbox();
      }
    });

    // 6. Pre-fill guest name into RSVP input if available
    var currentGuest = $("#cover-guest-name").text();
    if (currentGuest && currentGuest !== "Valued Guest" && currentGuest !== "Tamu Undangan") {
      $("#guest-full-name").val(currentGuest);
    }

    // Check if previously submitted in localStorage
    try {
      var savedRsvp = localStorage.getItem("wedding_rsvp_record");
      if (savedRsvp) {
        var parsed = JSON.parse(savedRsvp);
        if (parsed && parsed.name) {
          $("#guest-full-name").val(parsed.name);
          if (parsed.phone) $("#guest-phone").val(parsed.phone);
          if (parsed.message) $("#guest-message").val(parsed.message);
          if (parsed.attendance) window.selectAttendance(parsed.attendance);
        }
      }
    } catch (e) {}
  });

  // 7. Interactive RSVP Attendance Decision Handler
  window.selectAttendance = function(status) {
    $("#attendance-status").val(status);
    if (status === "attending") {
      $("#option-yes").addClass("is-selected");
      $("#option-no").removeClass("is-selected");
      $("#guest-count-container").slideDown(250);
      $("#btn-submit-text").html('<i class="fas fa-paper-plane"></i> Confirm Attendance');
    } else {
      $("#option-no").addClass("is-selected");
      $("#option-yes").removeClass("is-selected");
      $("#guest-count-container").slideUp(250);
      $("#btn-submit-text").html('<i class="fas fa-paper-plane"></i> Send Regrets & Wishes');
    }
  };

  // 8. RSVP Form Submission & Storage (Connected to MySQL Database via process-rsvp.php)
  window.handleRsvpSubmit = function(e) {
    if (e && e.preventDefault) e.preventDefault();

    var name = $.trim($("#guest-full-name").val());
    var phone = $.trim($("#guest-phone").val());
    var attendance = $("#attendance-status").val();
    var guests = (attendance === "attending") ? $("#guest-count").val() : "0";
    var message = $.trim($("#guest-message").val());

    if (!name) {
      alert("Please enter your name.");
      $("#guest-full-name").focus();
      return false;
    }

    var rsvpData = {
      name: name,
      phone: phone,
      attendance: attendance,
      guests: guests,
      message: message,
      date_submitted: new Date().toISOString()
    };

    var $submitBtn = $("#btn-submit-rsvp");
    var originalBtnHtml = $("#btn-submit-text").html();

    // Show loading state
    $submitBtn.prop("disabled", true).addClass("is-loading");
    $("#btn-submit-text").html('<i class="fas fa-spinner fa-spin"></i> Saving Response...');

    // Send to process-rsvp.php backend (Connected to MySQL Database)
    $.ajax({
      url: "process-rsvp.php",
      type: "POST",
      data: rsvpData,
      dataType: "json",
      timeout: 10000
    }).done(function(response) {
      // Save copy to LocalStorage
      try {
        localStorage.setItem("wedding_rsvp_record", JSON.stringify(rsvpData));
      } catch (err) {}

      // Update Success Message dynamically
      if (attendance === "attending") {
        var guestCountText = (guests && guests !== "1") ? " (" + guests + " guests)" : "";
        $(".success-icon").html('<i class="fas fa-check-circle" style="color:#40916C;"></i>');
        $(".success-title").text("See You There, " + name + "!");
        $("#success-desc-text").text("Your RSVP" + guestCountText + " has been joyfully recorded in our database. We cannot wait to celebrate together on 20 January 2027!");
      } else {
        $(".success-icon").html('<i class="fas fa-heart" style="color:#E76F51;"></i>');
        $(".success-title").text("Thank You, " + name + "!");
        $("#success-desc-text").text("We will miss you dearly, but we are so grateful for your warm wishes and blessings!");
      }

      // Transition views
      $("#rsvp-form").slideUp(350);
      $("#rsvp-success-box").slideDown(450);
    }).fail(function(xhr, status, error) {
      console.error("RSVP Database Submission Error:", status, error, xhr.responseText);
      var errMessage = "Could not save your RSVP to the database. Please check your connection and try again.";
      try {
        var resp = JSON.parse(xhr.responseText);
        if (resp && resp.error) errMessage = resp.error;
      } catch (e) {}
      alert(errMessage);
    }).always(function() {
      $submitBtn.prop("disabled", false).removeClass("is-loading");
      $("#btn-submit-text").html(originalBtnHtml);
    });

    return false;
  };

  window.resetRsvpForm = function() {
    $("#btn-submit-rsvp").prop("disabled", false).removeClass("is-loading");
    $("#rsvp-success-box").slideUp(300);
    $("#rsvp-form").slideDown(400);
  };

})(jQuery);






