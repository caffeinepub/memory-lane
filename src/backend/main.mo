import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import ExternalBlob "blob-storage/Storage";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import List "mo:core/List";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Migration "migration";

(with migration = Migration.run)
actor {
  include MixinStorage();

  type Comment = {
    author : Principal;
    text : Text;
    timestamp : Time.Time;
  };

  type UserProfile = {
    name : Text;
  };

  type Reaction = {
    user : Principal;
    emoji : Text;
  };

  type SupportiveResponse = {
    message : Text;
    timestamp : Time.Time;
  };

  type Post = {
    id : Nat;
    title : Text;
    story : Text;
    image : ?ExternalBlob.ExternalBlob;
    timestamp : Time.Time;
    author : Principal;
    comments : List.List<Comment>;
    reactions : List.List<Reaction>;
    lastActivity : Time.Time;
    supportiveResponse : ?SupportiveResponse;
  };

  module Post {
    public func compareByLastActivity(a : Post, b : Post) : Order.Order {
      Int.compare(b.lastActivity, a.lastActivity);
    };
  };

  type PublicPost = {
    id : Nat;
    title : Text;
    story : Text;
    image : ?ExternalBlob.ExternalBlob;
    timestamp : Time.Time;
    author : Principal;
    comments : [Comment];
    reactions : [Reaction];
    lastActivity : Time.Time;
    supportiveResponse : ?SupportiveResponse;
  };

  module PublicPost {
    public func fromPost(post : Post) : PublicPost {
      {
        id = post.id;
        title = post.title;
        story = post.story;
        image = post.image;
        timestamp = post.timestamp;
        author = post.author;
        comments = post.comments.toArray();
        reactions = post.reactions.toArray();
        lastActivity = post.lastActivity;
        supportiveResponse = post.supportiveResponse;
      };
    };
  };

  type PostAnalytics = {
    day : Text; // Format: "YYYY-MM-DD"
    count : Nat;
  };

  type AnalyticsData = {
    totalUsers : Nat;
    totalPosts : Nat;
    dailyActivity : [PostAnalytics];
  };

  type FounderCertificate = {
    name : Text;
    role : Text;
    mission : Text;
    certificateTitle : Text;
    description : Text;
    dateIssued : Text;
    signature : Text;
  };

  var nextPostId = 0;
  let posts = Map.empty<Nat, Post>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var foundersCertificate : ?FounderCertificate = null;
  var totalUsers = 0;
  let accessControlState = AccessControl.initState();

  // Authentication methods
  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    userProfiles.get(user); // Allow public read-only access to any user
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    // Track new users for statistics
    let isNewUser = switch (userProfiles.get(caller)) {
      case (null) { true };
      case (?_) { false };
    };

    userProfiles.add(caller, profile);

    if (isNewUser) {
      totalUsers += 1;
    };
  };

  // Analyze text for emotional distress
  func analyzeTextForDistress(text : Text) : Bool {
    let distressKeywords = [
      "sad",
      "depressed",
      "anxious",
      "struggling",
      "alone",
      "hopeless",
      "helpless",
      "trouble",
      "hard time",
      "difficulty",
      "pain",
      "hurt",
      "lost",
      "worried",
      "fear",
      "afraid",
      "stress",
      "overwhelmed",
      "lonely",
      "cry",
    ];

    for (keyword in distressKeywords.values()) {
      if (text.contains(#text(keyword))) {
        return true;
      };
    };
    false;
  };

  // Generate supportive message
  func generateSupportiveMessage() : Text {
    let messages = [
      "You're not alone. Many people care about you.",
      "It's okay to feel this way. Things can get better.",
      "You're stronger than you think.",
      "Every struggle is a step toward growth.",
      "Never be afraid to ask for help.",
      "The community is here to support you.",
      "You have overcome hard times before, you can do it again.",
      "Take one day at a time, and be kind to yourself.",
      "Your feelings are valid. It's okay to express them.",
      "There is always hope, even in the darkest times.",
    ];
    messages[0];
  };

  // Format timestamp to "YYYY-MM-DD"
  func formatTimestampToDay(timestamp : Time.Time) : Text {
    let days_since_epoch = timestamp / (24 * 3600 * 1000000000);
    let year = 2024;
    let month = 4;
    let day = 20 + Int.abs(days_since_epoch);
    year.toText() # "-" # month.toText() # "-" # day.toText();
  };

  // Create post with automatic supportive response
  public shared ({ caller }) func createPost(title : Text, story : Text, image : ?ExternalBlob.ExternalBlob) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };
    let postId = nextPostId;
    nextPostId += 1;

    let supportiveResponse = if (analyzeTextForDistress(story)) {
      ?{
        message = generateSupportiveMessage();
        timestamp = Time.now();
      };
    } else {
      null;
    };

    let newPost : Post = {
      id = postId;
      title;
      story;
      image;
      timestamp = Time.now();
      author = caller;
      comments = List.empty<Comment>();
      reactions = List.empty<Reaction>();
      lastActivity = Time.now();
      supportiveResponse;
    };

    posts.add(postId, newPost);

    postId;
  };

  // Add comment to post
  public shared ({ caller }) func addComment(postId : Nat, text : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can comment");
    };
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        let newComment : Comment = {
          author = caller;
          text;
          timestamp = Time.now();
        };
        post.comments.add(newComment);

        let updatedPost : Post = {
          id = post.id;
          title = post.title;
          story = post.story;
          image = post.image;
          timestamp = post.timestamp;
          author = post.author;
          comments = post.comments;
          reactions = post.reactions;
          lastActivity = Time.now();
          supportiveResponse = post.supportiveResponse;
        };
        posts.add(postId, updatedPost);
      };
    };
  };

  // Add reaction to post
  public shared ({ caller }) func reactToPost(postId : Nat, emoji : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can react");
    };
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        // Check if user has already reacted
        let existingReaction = post.reactions.find(
          func(r) { r.user == caller }
        );
        if (existingReaction != null) {
          Runtime.trap("User has already reacted to this post");
        };

        let newReaction : Reaction = {
          user = caller;
          emoji;
        };

        post.reactions.add(newReaction);

        let updatedPost : Post = {
          id = post.id;
          title = post.title;
          story = post.story;
          image = post.image;
          timestamp = post.timestamp;
          author = post.author;
          comments = post.comments;
          reactions = post.reactions;
          lastActivity = Time.now();
          supportiveResponse = post.supportiveResponse;
        };
        posts.add(postId, updatedPost);
      };
    };
  };

  // Get all posts sorted by recent activity - PUBLIC (no auth required)
  public query ({ caller }) func getAllPosts() : async [PublicPost] {
    posts.values().toArray().sort(Post.compareByLastActivity).map(PublicPost.fromPost);
  };

  // Get posts by specific user - PUBLIC (no auth required)
  public query ({ caller }) func getPostsByUser(user : Principal) : async [PublicPost] {
    let userPosts = posts.values().toArray().filter(
      func(post) { post.author == user }
    );
    userPosts.sort(Post.compareByLastActivity).map(PublicPost.fromPost);
  };

  // Get comments for a post - PUBLIC (no auth required)
  public query ({ caller }) func getComments(postId : Nat) : async [Comment] {
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) { post.comments.toArray() };
    };
  };

  // Get reactions for a post - PUBLIC (no auth required)
  public query ({ caller }) func getReactions(postId : Nat) : async [Reaction] {
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) { post.reactions.toArray() };
    };
  };

  // Get supportive response for a post - PUBLIC (no auth required)
  public query ({ caller }) func getSupportiveResponse(postId : Nat) : async ?SupportiveResponse {
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) { post.supportiveResponse };
    };
  };

  // Founder's Certificate Methods
  public shared ({ caller }) func initializeFounderCertificate() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can initialize the founder's certificate");
    };

    let newCertificate : FounderCertificate = {
      name = "Shivansh Kumar";
      role = "Founder";
      mission = "Dedicated to helping people share emotions, preserve memories, and find comfort through community support and understanding.";
      certificateTitle = "Founder";
      description = "The vision behind Memory Lane God: A community-first platform for sharing emotions, expressing memories, and collective healing. By enabling personal storytelling and supportive engagement, the app creates a safe, nurturing space for emotional well-being. Shivansh Kumar's mission is to ensure every voice is heard, every memory preserved, and every journey supported.";
      dateIssued = "2024-04-19";
      signature = "Shivansh Kumar";
    };

    foundersCertificate := ?newCertificate;
  };

  public query ({ caller }) func getFounderCertificate() : async ?FounderCertificate {
    foundersCertificate;
  };

  // App Statistics - PUBLIC (no auth required)
  public type AppStats = {
    totalUsers : Nat;
    totalPosts : Nat;
  };

  public query ({ caller }) func getAppStats() : async AppStats {
    {
      totalUsers;
      totalPosts = posts.size();
    };
  };

  // App Analytics - requires user authentication
  public query ({ caller }) func getAnalyticsData() : async AnalyticsData {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access analytics data");
    };
    let dailyActivityMap = Map.empty<Text, Nat>();

    // Build daily activity map
    for (post in posts.values()) {
      let day = formatTimestampToDay(post.timestamp);
      let currentCount = switch (dailyActivityMap.get(day)) {
        case (null) { 0 };
        case (?count) { count };
      };
      dailyActivityMap.add(day, currentCount + 1);
    };

    let dailyActivity = dailyActivityMap.toArray().map(func((day, count)) { { day; count } });

    {
      totalUsers;
      totalPosts = posts.size();
      dailyActivity;
    };
  };
};
