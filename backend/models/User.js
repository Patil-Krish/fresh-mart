const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    emailHash: {
      type: String,
      unique: true,
      sparse: true,
      index: true
    },
    password: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      default: ""
    },
    address: {
      type: String,
      default: ""
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user"
    }
  },
  {
    timestamps: true
  }
);

// Virtual for clean JSON serialization (hide password, emailHash, and raw encrypted ciphertext)
userSchema.methods.toSafeObject = function () {
  const { decryptField } = require("../middleware/auth");
  const obj = this.toObject();
  delete obj.password;
  delete obj.emailHash;
  if (obj.email && obj.email.startsWith("enc:v1:")) obj.email = decryptField(obj.email);
  if (obj.phone && obj.phone.startsWith("enc:v1:")) obj.phone = decryptField(obj.phone);
  if (obj.address && obj.address.startsWith("enc:v1:")) obj.address = decryptField(obj.address);
  return obj;
};

// Public/session-safe user summary (never exposes login ID/email to client storage)
userSchema.methods.toSessionObject = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    role: this.role
  };
};

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
