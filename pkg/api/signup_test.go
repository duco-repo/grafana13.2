package api

import (
	"context"
	"net/http"
	"testing"

	"github.com/stretchr/testify/require"

	tempuser "github.com/grafana/grafana/pkg/services/temp_user"
	"github.com/grafana/grafana/pkg/services/temp_user/tempusertest"
)

func TestVerifyUserSignUpEmail(t *testing.T) {
	const email = "member@example.test"
	for _, tc := range []struct {
		name   string
		status tempuser.TempUserStatus
		email  string
		valid  bool
	}{
		{"active signup", tempuser.TmpUserSignUpStarted, email, true},
		{"different email", tempuser.TmpUserSignUpStarted, "other@example.test", false},
		{"pending invitation", tempuser.TmpUserInvitePending, email, false},
		{"completed signup", tempuser.TmpUserCompleted, email, false},
		{"expired signup", tempuser.TmpUserExpired, email, false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			hs := HTTPServer{tempUserService: &tempusertest.FakeTempUserService{
				GetTempUserByCodeFN: func(context.Context, *tempuser.GetTempUserByCodeQuery) (*tempuser.TempUserDTO, error) {
					return &tempuser.TempUserDTO{Email: tc.email, Status: tc.status}, nil
				},
			}}
			valid, rsp := hs.verifyUserSignUpEmail(t.Context(), email, "fixture")
			require.Equal(t, tc.valid, valid)
			if tc.valid {
				require.Nil(t, rsp)
				return
			}
			require.NotNil(t, rsp)
			require.Equal(t, http.StatusNotFound, rsp.Status())
		})
	}
}
