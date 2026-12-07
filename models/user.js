const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose");

const userSchema = new Schema({
    email: {
        type: String,
        required: true
    },
    avatar: {
        url: {
            type: String,
            default: "/images/avatars/avatar-1.svg",
        },
        filename: {
            type: String,
            default: "avatar-1",
        },
    },
});

userSchema.plugin(passportLocalMongoose);
module.exports = mongoose.model('User', userSchema);