import Map "mo:core/Map";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Float "mo:core/Float";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Migration "migration";

(with migration = Migration.run)
actor {
  include MixinStorage();
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type Id = Text;
  type Timestamp = Int;
  type UserRole = AccessControl.UserRole;
  type Location = { latitude : Float; longitude : Float };
  type Gender = { #male; #female; #other };

  module TripStatus {
    public type T = { #searching; #ongoing; #completed; #cancelled };
    public func compare(a : T, b : T) : Order.Order {
      switch (a, b) {
        case (#searching, #searching) { #equal };
        case (#ongoing, #ongoing) { #equal };
        case (#completed, #completed) { #equal };
        case (#cancelled, #cancelled) { #equal };
        case (#searching, _) { #less };
        case (#ongoing, #searching) { #greater };
        case (#ongoing, _) { #less };
        case (#completed, #cancelled) { #less };
        case (#completed, _) { #greater };
        case (#cancelled, _) { #greater };
      };
    };
  };

  module VehicleType {
    public type T = { #bike; #auto };
    public func compare(a : T, b : T) : Order.Order {
      switch (a, b) {
        case (#bike, #bike) { #equal };
        case (#auto, #auto) { #equal };
        case (#bike, #auto) { #less };
        case (#auto, #bike) { #greater };
      };
    };
  };

  module KYCStatus {
    public type T = { #pending; #verified; #rejected };
    public func compare(a : T, b : T) : Order.Order {
      switch (a, b) {
        case (#pending, #pending) { #equal };
        case (#verified, #verified) { #equal };
        case (#rejected, #rejected) { #equal };
        case (#pending, _) { #less };
        case (#verified, #rejected) { #less };
        case (#verified, _) { #greater };
        case (#rejected, _) { #greater };
      };
    };
  };

  type Trip = {
    tripId : Id;
    captain : Principal;
    rider : Principal;
    pickupLocation : Location;
    dropLocation : Location;
    distance : Float;
    fare : Nat;
    vehicleType : VehicleType.T;
    status : TripStatus.T;
    startTime : Timestamp;
    endTime : ?Timestamp;
    pickupText : Text;
    dropText : Text;
    preferWomenCaptain : Bool;
  };

  type Recharge = {
    id : Id;
    captain : Principal;
    amount : Nat;
    timestamp : Timestamp;
    active : Bool;
  };

  type CaptainProfile = {
    id : Id;
    principal : Principal;
    fullName : Text;
    mobileNumber : Text;
    aadhaarNumber : Text;
    panNumber : Text;
    aadhaarPhoto : Storage.ExternalBlob;
    panPhoto : Storage.ExternalBlob;
    selfiePhoto : Storage.ExternalBlob;
    isVerified : Bool;
    kycStatus : KYCStatus.T;
    rejectionReason : ?Text;
    rechargeActive : Bool;
    totalEarnings : Nat;
    totalTrips : Nat;
    gender : Gender;
  };

  type RiderProfile = {
    id : Id;
    principal : Principal;
    name : Text;
    mobileNumber : Text;
    gender : Gender;
  };

  type UserProfile = { name : Text; role : Text };

  type WithdrawalRequest = {
    id : Id;
    captain : Principal;
    upiId : Text;
    amount : Nat;
    timestamp : Timestamp;
    status : Text;
  };

  type SOSAlert = {
    id : Id;
    rider : Principal;
    tripId : Id;
    timestamp : Timestamp;
    location : Location;
  };

  let captains = Map.empty<Principal, CaptainProfile>();
  let riders = Map.empty<Principal, RiderProfile>();
  let trips = Map.empty<Id, Trip>();
  let recharges = Map.empty<Principal, Recharge>();
  let withdrawals = Map.empty<Id, WithdrawalRequest>();
  let sosAlerts = Map.empty<Id, SOSAlert>();
  let tripCounter = Map.empty<Principal, Nat>();
  let totalEarningsMap = Map.empty<Principal, Nat>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  func generateUUID() : Text {
    let now = Time.now();
    now.toText();
  };

  // ── Required profile functions ──────────────────────────────────────────────

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // ── Captain registration ────────────────────────────────────────────────────

  type RegisterCaptainInput = {
    fullName : Text;
    mobileNumber : Text;
    aadhaarNumber : Text;
    panNumber : Text;
    aadhaarPhoto : Storage.ExternalBlob;
    panPhoto : Storage.ExternalBlob;
    selfiePhoto : Storage.ExternalBlob;
    gender : Gender;
  };

  public shared ({ caller }) func registerCaptain(input : RegisterCaptainInput) : async CaptainProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can register as captain");
    };
    if (not input.mobileNumber.startsWith(#text("+91"))) {
      Runtime.trap("Mobile number must include country code +91");
    };
    let captainId = generateUUID();
    let captainProfile : CaptainProfile = {
      id = captainId;
      principal = caller;
      fullName = input.fullName;
      mobileNumber = input.mobileNumber;
      aadhaarNumber = input.aadhaarNumber;
      panNumber = input.panNumber;
      aadhaarPhoto = input.aadhaarPhoto;
      panPhoto = input.panPhoto;
      selfiePhoto = input.selfiePhoto;
      isVerified = false;
      kycStatus = #pending;
      rejectionReason = null;
      rechargeActive = false;
      totalEarnings = 0;
      totalTrips = 0;
      gender = input.gender;
    };
    captains.add(caller, captainProfile);
    captainProfile;
  };

  public query ({ caller }) func getCaptainInfo() : async ?CaptainProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get captain info");
    };
    captains.get(caller);
  };

  public query ({ caller }) func getCaptainProfile(captainId : Principal) : async CaptainProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view captain profiles");
    };
    switch (captains.get(captainId)) {
      case (null) { Runtime.trap("Captain not found") };
      case (?profile) { profile };
    };
  };

  // ── Rider registration ──────────────────────────────────────────────────────

  type RegisterRiderInput = {
    name : Text;
    mobileNumber : Text;
    gender : Gender;
  };

  public shared ({ caller }) func registerRider(input : RegisterRiderInput) : async RiderProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can register as rider");
    };
    if (not input.mobileNumber.startsWith(#text("+91"))) {
      Runtime.trap("Mobile number must include country code +91");
    };
    let riderId = generateUUID();
    let riderProfile : RiderProfile = {
      id = riderId;
      principal = caller;
      name = input.name;
      mobileNumber = input.mobileNumber;
      gender = input.gender;
    };
    riders.add(caller, riderProfile);
    riderProfile;
  };

  public query ({ caller }) func getRiderProfile() : async ?RiderProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get rider profile");
    };
    riders.get(caller);
  };

  // ── Fare calculation ────────────────────────────────────────────────────────

  type FareEstimateInput = {
    vehicleType : VehicleType.T;
    distance : Float;
  };

  type FareEstimateResult = {
    baseFare : Nat;
    distanceFare : Nat;
    totalFare : Nat;
    vehicleType : VehicleType.T;
    distance : Float;
  };

  public query func calculateFare(input : FareEstimateInput) : async FareEstimateResult {
    var baseFare : Nat = 0;
    var distanceFareInt : Int = 0;
    var distanceFare : Nat = 0;
    switch (input.vehicleType) {
      case (#bike) {
        baseFare := 20;
        let extra = input.distance - 2.0;
        if (extra > 0.0) {
          distanceFareInt := (extra * 9.0).toInt();
        };
      };
      case (#auto) {
        baseFare := 30;
        let extra = input.distance - 1.5;
        if (extra > 0.0) {
          distanceFareInt := (extra * 13.0).toInt();
        };
      };
    };
    if (distanceFareInt > 0) {
      distanceFare := distanceFareInt.toNat();
    };
    let totalFare = baseFare + distanceFare;
    {
      baseFare;
      distanceFare;
      totalFare;
      vehicleType = input.vehicleType;
      distance = input.distance;
    };
  };

  // ── Booking ─────────────────────────────────────────────────────────────────

  type BookingRequest = {
    pickupLocation : Location;
    dropLocation : Location;
    distance : Float;
    fare : Nat;
    vehicleType : VehicleType.T;
    pickupText : Text;
    dropText : Text;
    preferWomenCaptain : Bool;
  };

  type BookingResult = {
    tripId : Id;
    status : TripStatus.T;
    fare : Nat;
    pickupLocation : Location;
    dropLocation : Location;
    vehicleType : VehicleType.T;
  };

  public shared ({ caller }) func bookRide(request : BookingRequest) : async BookingResult {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can book rides");
    };
    let riderGender = switch (riders.get(caller)) {
      case (null) { Runtime.trap("Rider profile not found") };
      case (?profile) { profile.gender };
    };
    if (request.preferWomenCaptain) {
      switch (riderGender) {
        case (#female) {};
        case (_) { Runtime.trap("Only female riders can prefer women captains.") };
      };
    };
    // Find an available captain with active recharge and verified KYC
    let availableCaptain = captains.values().toArray().find(
      func(c : CaptainProfile) : Bool { c.rechargeActive and c.kycStatus == #verified }
    );
    let filteredCaptain = switch (availableCaptain, request.preferWomenCaptain) {
      case (?captain, true) { if (captain.gender == #female) { ?captain } else { null } };
      case (_, _) { availableCaptain };
    };
    let assignedCaptain = switch (filteredCaptain) {
      case (null) { caller }; // fallback: no captain assigned yet
      case (?c) { c.principal };
    };
    let tripId = generateUUID();
    let trip : Trip = {
      tripId;
      captain = assignedCaptain;
      rider = caller;
      pickupLocation = request.pickupLocation;
      dropLocation = request.dropLocation;
      distance = request.distance;
      fare = request.fare;
      vehicleType = request.vehicleType;
      status = #searching;
      startTime = Time.now();
      endTime = null;
      pickupText = request.pickupText;
      dropText = request.dropText;
      preferWomenCaptain = request.preferWomenCaptain;
    };
    trips.add(tripId, trip);
    {
      tripId;
      status = trip.status;
      fare = trip.fare;
      pickupLocation = trip.pickupLocation;
      dropLocation = trip.dropLocation;
      vehicleType = trip.vehicleType;
    };
  };

  public query ({ caller }) func getActiveTrips() : async [Trip] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view active trips");
    };
    trips.values().toArray().filter(
      func(trip : Trip) : Bool {
        (trip.captain == caller or trip.rider == caller) and
        trip.status != #cancelled and trip.status != #completed
      }
    );
  };

  public shared ({ caller }) func updateTripStatus(tripId : Id, newStatus : TripStatus.T) : async Trip {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update trip status");
    };
    switch (trips.get(tripId)) {
      case (null) { Runtime.trap("Trip not found") };
      case (?trip) {
        if (trip.captain != caller and trip.rider != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You are not a participant of this trip");
        };
        let now = Time.now();
        let updatedTrip : Trip = {
          trip with
          status = newStatus;
          endTime = if (newStatus == #completed or newStatus == #cancelled) { ?now } else { trip.endTime };
        };
        trips.add(tripId, updatedTrip);
        switch (trip.status, newStatus) {
          case (#ongoing, #completed) {
            let captainTripCount = switch (tripCounter.get(trip.captain)) {
              case (null) { 0 };
              case (?count) { count };
            };
            tripCounter.add(trip.captain, captainTripCount + 1);
            let captainEarnings = switch (totalEarningsMap.get(trip.captain)) {
              case (null) { 0 };
              case (?total) { total };
            };
            totalEarningsMap.add(trip.captain, captainEarnings + trip.fare);
            switch (captains.get(trip.captain)) {
              case (null) {};
              case (?profile) {
                captains.add(
                  trip.captain,
                  {
                    profile with
                    totalEarnings = profile.totalEarnings + trip.fare;
                    totalTrips = profile.totalTrips + 1;
                  },
                );
              };
            };
          };
          case (_) {};
        };
        updatedTrip;
      };
    };
  };

  // ── GPS tracking ────────────────────────────────────────────────────────────

  type GPSUpdateRequest = {
    tripId : Id;
    location : Location;
  };

  public shared ({ caller }) func updateGPS(update : GPSUpdateRequest) : async Trip {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update GPS");
    };
    switch (trips.get(update.tripId)) {
      case (null) { Runtime.trap("Trip not found") };
      case (?trip) {
        if (trip.captain != caller) {
          Runtime.trap("Unauthorized: Only the assigned captain can update GPS");
        };
        trip;
      };
    };
  };

  public query ({ caller }) func getCurrentTrip(principal : Principal) : async Trip {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view trips");
    };
    if (caller != principal and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own current trip");
    };
    switch (
      trips.values().toArray().find(
        func(trip : Trip) : Bool {
          (trip.captain == principal or trip.rider == principal) and
          (trip.status == #searching or trip.status == #ongoing)
        }
      )
    ) {
      case (null) { Runtime.trap("No active trip found") };
      case (?trip) { trip };
    };
  };

  public query ({ caller }) func getTripHistory(principal : Principal) : async [Trip] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view trip history");
    };
    if (caller != principal and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own trip history");
    };
    trips.values().toArray().filter(
      func(trip : Trip) : Bool {
        trip.captain == principal or trip.rider == principal
      }
    );
  };

  // ── Recharge ────────────────────────────────────────────────────────────────

  type RechargeCaptainInput = { amount : Nat };

  public shared ({ caller }) func rechargeCaptain(input : RechargeCaptainInput) : async Recharge {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can recharge");
    };
    if (input.amount != 5000) {
      Runtime.trap("Invalid recharge amount. Only flat 50/ recharge is allowed.");
    };
    switch (recharges.get(caller)) {
      case (?recharge) {
        if (recharge.active) {
          Runtime.trap("You already have an active recharge. No need to recharge again.");
        };
      };
      case (null) {};
    };
    let rechargeId = generateUUID();
    let recharge : Recharge = {
      id = rechargeId;
      captain = caller;
      amount = input.amount;
      timestamp = Time.now();
      active = true;
    };
    recharges.add(caller, recharge);
    switch (captains.get(caller)) {
      case (null) { Runtime.trap("Captain profile not found") };
      case (?profile) {
        captains.add(caller, { profile with rechargeActive = true });
      };
    };
    recharge;
  };

  // ── Withdrawal ──────────────────────────────────────────────────────────────

  type WithdrawalInput = {
    upiId : Text;
    amount : Nat;
  };

  public shared ({ caller }) func requestWithdrawal(input : WithdrawalInput) : async WithdrawalRequest {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can request withdrawals");
    };
    switch (captains.get(caller)) {
      case (null) { Runtime.trap("Only captains can request withdrawals") };
      case (?_) {};
    };
    let currentTime = Time.now();
    let istOffsetNs : Int = 19_800_000_000_000;
    let istTime = currentTime + istOffsetNs;
    let currentHour = (istTime / 3_600_000_000_000) % 24;
    if (currentHour < 19 or currentHour >= 22) {
      Runtime.trap("Withdrawals are only allowed between 7PM and 10PM IST.");
    };
    let withdrawalAmount : Nat = if (input.amount == 0) {
      switch (totalEarningsMap.get(caller)) {
        case (null) { Runtime.trap("No earnings found") };
        case (?total) {
          if (total == 0) { Runtime.trap("You have no earnings to withdraw.") };
          total;
        };
      };
    } else {
      input.amount;
    };
    let requestId = generateUUID();
    let withdrawal : WithdrawalRequest = {
      id = requestId;
      captain = caller;
      upiId = input.upiId;
      amount = withdrawalAmount;
      timestamp = currentTime;
      status = "pending";
    };
    withdrawals.add(requestId, withdrawal);
    withdrawal;
  };

  // ── SOS ─────────────────────────────────────────────────────────────────────

  public shared ({ caller }) func sendSOS(tripId : Id, location : Location) : async SOSAlert {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can send SOS");
    };
    switch (trips.get(tripId)) {
      case (null) { Runtime.trap("Trip not found") };
      case (?trip) {
        if (trip.rider != caller) {
          Runtime.trap("Unauthorized: Only the rider of this trip can send SOS");
        };
      };
    };
    let sosId = generateUUID();
    let sosAlert : SOSAlert = {
      id = sosId;
      rider = caller;
      tripId;
      timestamp = Time.now();
      location;
    };
    sosAlerts.add(sosId, sosAlert);
    sosAlert;
  };

  // ── Emergency contacts (public info) ────────────────────────────────────────

  type EmergencyContact = {
    name : Text;
    mobileNumber : Text;
    relation : Text;
  };

  public query func getDefaultEmergencyContacts() : async [EmergencyContact] {
    let emergencyContact : EmergencyContact = {
      name = "Police Emergency Number";
      mobileNumber = "+91 112";
      relation = "Emergency Services";
    };
    [emergencyContact];
  };

  // ── Get all captains with KYC status (admin only) ────────────────────────────

  public query ({ caller }) func getAdminCaptainList() : async [CaptainProfile] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view the captain list");
    };
    captains.values().toArray();
  };

  // ── Admin: approve/reject captain KYC ───────────────────────────────────────

  public shared ({ caller }) func adminApproveCaptain(captainId : Principal) : async CaptainProfile {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can approve captains");
    };
    switch (captains.get(captainId)) {
      case (null) { Runtime.trap("Captain not found") };
      case (?profile) {
        let updatedProfile = {
          profile with
          kycStatus = #verified;
          rejectionReason = null;
          rechargeActive = false;
        };
        captains.add(captainId, updatedProfile);
        updatedProfile;
      };
    };
  };

  public shared ({ caller }) func adminRejectCaptain(captainId : Principal, reason : Text) : async CaptainProfile {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can reject captains");
    };
    switch (captains.get(captainId)) {
      case (null) { Runtime.trap("Captain not found") };
      case (?profile) {
        let updated = { profile with kycStatus = #rejected; rejectionReason = ?reason };
        captains.add(captainId, updated);
        updated;
      };
    };
  };

  // ── Admin: get all SOS alerts ───────────────────────────────────────────────

  public query ({ caller }) func getAllSOSAlerts() : async [SOSAlert] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all SOS alerts");
    };
    sosAlerts.values().toArray();
  };

  // ── Admin: get all withdrawal requests ──────────────────────────────────────

  public query ({ caller }) func getAllWithdrawalRequests() : async [WithdrawalRequest] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all withdrawal requests");
    };
    withdrawals.values().toArray();
  };
};
